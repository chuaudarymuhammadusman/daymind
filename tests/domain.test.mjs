import test from "node:test";
import assert from "node:assert/strict";
import {
  plan,
  task,
  shift,
  fresh,
  overlaps,
  dump,
  learned,
  parseTime,
  validDay,
  suggestion,
} from "../src/domain.ts";
const day = "2026-12-31";
test("local days, midnight and invalid dates", () => {
  assert.equal(shift(day, 1), "2027-01-01");
  assert.equal(validDay("2026-02-29"), false);
  assert.equal(parseTime("24:01"), -1);
  assert.equal(parseTime("00:00"), 0);
});
test("a rescue preserves fixed and completed blocks across workspaces", () => {
  const fixed = { ...task("class", day, 1), fixed: true, start: 510 };
  const done = { ...task("done", day), done: true, start: 480 };
  const old = task("late", shift(day, -1)),
    later = task("later", day);
  const tasks = [fixed, done, old, later];
  const { changes } = plan(tasks, day, 475, 0, true, false);
  assert.deepEqual(
    changes.map((c) => c.start),
    [540, 570],
  );
  assert.equal(old.start, null);
  assert.equal(overlaps(changes[0], [fixed]), false);
  assert.equal(overlaps({ ...old, day, start: 509 }, [fixed]), true);
});
test("reports overflow and only moves items after approval", () => {
  const x = task("paper", day);
  const p = plan([x], day, 1310, -1, false, true);
  assert.deepEqual(p.left, [x]);
  assert.equal(x.start, null);
});
test("review drafts in two languages", () => {
  const a = dump("Report tomorrow 1h!，练习今天20分钟", day, 1);
  assert.deepEqual(
    a.map((t) => [t.minutes, t.title, t.day, t.high]),
    [
      [60, "Report", shift(day, 1), true],
      [20, "练习", day, false],
    ],
  );
});
test("neutral cold start, explicit preference wins, no sample learning", () => {
  const d = fresh();
  d.memory = true;
  d.events = Array.from({ length: 5 }, (_, i) => ({
    kind: "complete",
    at: new Date(day + "T18:00").getTime(),
    task: String(i),
    text: "",
  }));
  assert.equal(learned(d).choice, "late");
  d.prefer = "early";
  assert.equal(learned(d).choice, "early");
  d.events[0].sample = 2;
  assert.equal(learned(d).inferred, "");
  d.memory = false;
  assert.equal(learned(d).n, 0);
});
test("energy caps tasks and respects the next event", () => {
  const d = fresh(false);
  d.tasks = [
    task("a", day),
    { ...task("b", day), minutes: 15 },
    { ...task("fixed", day, 2), fixed: true, start: 600 },
  ];
  assert.equal(suggestion(d, day, 580, 0).t.title, "b");
  d.energy = true;
  assert.equal(suggestion(d, day, 480, 0).t.title, "b");
});
import { answer, prompts } from "../src/assistant.ts";
test("guide handles common typos, bilingual questions, history and a useful fallback", () => {
  const d = fresh(false),
    ask = (q) => answer(q, d, day, shift(day, 1), (t) => t.title, String);
  assert.match(ask("calender"), /Calendar/);
  assert.match(ask("how to set a remider"), /Background/);
  assert.match(ask("how to reshedule"), /Rescue/);
  assert.match(ask(prompts(d, day)[0]), /Add task/);
  assert.match(ask("tasks today"), /What do you need/);
  for (const q of ["", "  ", "🌦", "nonsense"]) assert.ok(ask(q).length > 20);
  d.tasks.push({ ...task("Water plants", day), high: true });
  assert.match(ask("urgent"), /Water plants/);
  assert.doesNotMatch(ask("finished"), /Water plants/);
  d.events.push({ kind: "complete", at: Date.now(), text: "Read" });
  assert.match(ask("finished"), /Read/);
  d.lang = "zh";
  assert.match(ask("今天有哪些任务？"), /Water plants/);
  assert.match(ask("如何添加任务"), /新增任务/);
});
import { approve, standard, validRoutine, flexible } from "../src/domain.ts";
test("cold start, rest and appointment conflicts across workspaces", () => {
  const d = fresh(false);
  assert.deepEqual(flexible(d.tasks, day, -1, false), []);
  const event = { ...task("Class", day, 1), fixed: true, start: 770 };
  const tasks = [task("A", day), task("B", day), event];
  const p = plan(tasks, day, 728, 0, false, false, standard);
  assert.deepEqual(
    p.changes.map((t) => t.start),
    [805, 840],
  );
  assert.deepEqual(p.conflicts, [event]);
  assert.equal(tasks[0].start, null);
  assert.equal(
    plan(tasks, day, 1130, 0, false, false, standard).changes[0].start,
    1185,
  );
  assert.equal(
    plan(tasks, day, 1300, 0, false, false, standard).left.length,
    2,
  );
  assert.ok(!validRoutine({ ...standard, sleep: 1100 }));
  assert.ok(!validRoutine({ ...standard, lunch: 1130 }));
  assert.equal(suggestion({ ...d, tasks }, day, 750, -1).t, undefined);
});
test("ordered and removed tasks, explicit approval and start reminders", () => {
  const a = task("A", day),
    b = task("B", day),
    c = task("C", day);
  const d = { ...fresh(false), tasks: [a, b, c] };
  const p = plan(
    d.tasks,
    day,
    425,
    -1,
    false,
    false,
    standard,
    [b.id, a.id, c.id],
    [c.id],
  );
  assert.deepEqual(
    p.changes.map((t) => [t.title, t.start]),
    [
      ["B", 480],
      ["A", 515],
      ["C", null],
    ],
  );
  const saved = approve(d, p.changes, standard, [b.id]);
  assert.equal(saved.notes[0].link, b.id);
  assert.equal(new Date(saved.notes[0].alarm).getHours(), 8);
  assert.equal(d.tasks[1].start, null);
  assert.equal(d.notes.length, 0);
  assert.equal(
    approve({ ...d, ...saved }, p.changes, standard, []).notes.length,
    0,
  );
});
import { syncReminders } from "../src/domain.ts";
test("task changes follow planned reminders without touching manually edited ones", () => {
  const t = { ...task("Revised", day), start: 615 };
  const manual = {
    id: "a",
    title: "Independent",
    area: 0,
    link: t.id,
    alarm: 12345,
  };
  const notes = [manual, { ...manual, id: "b", planned: true }];
  const revised = syncReminders(notes, t);
  assert.equal(revised[0], manual);
  assert.equal(revised[1].title, "Revised");
  assert.equal(new Date(revised[1].alarm).getHours(), 10);
  assert.deepEqual(syncReminders(notes, { ...t, done: true }), [manual]);
  assert.deepEqual(syncReminders(notes, { ...t, start: null }), [manual]);
});
test("guide separates requests for help from questions about records", () => {
  const d = fresh(false),
    ask = (q) => answer(q, d, day, shift(day, 1), (t) => t.title, String);
  d.events.push({ kind: "focus", at: Date.now(), text: "Study", minutes: 20 });
  assert.match(ask("how long did I focus?"), /20 min/);
  assert.match(ask("how do I add tasks in DayMind?"), /Add task/);
  assert.match(ask("weather today"), /I can check/);
  assert.match(ask("fix my day"), /Rescue/);
});
import { respond, missing, outline } from "../src/conversation.ts";
const say = (d, s) => {
  d.chat = respond(s, d, day, 0, (t) => t.title);
  return d.chat.draft;
};
test("study conversation persists, asks only for missing details and protects existing time", () => {
  const d = fresh(false),
    tomorrow = shift(day, 1);
  d.tasks.push({
    ...task("Lab", tomorrow, 2),
    fixed: true,
    start: 810,
    minutes: 60,
  });
  let v = say(d, "Plan a schedule for me to study artificial neural networks");
  assert.equal(v.title, "study artificial neural networks");
  assert.equal(missing(v), "day");
  d.chat = JSON.parse(JSON.stringify(d.chat));
  v = say(d, "tomorow 11 am to 5 pm for two hours");
  assert.equal(missing(v), "due");
  v = say(d, "by 4pm");
  assert.equal(missing(v), "constraints");
  v = say(d, "busy 15:00–15:30, 10 min breaks");
  assert.equal(missing(v), "ready");
  assert.equal(outline(v, d, day, 999).slots.length, 0);
  const p = outline(say(d, "by 5pm"), d, day, 999);
  assert.equal(p.error, "");
  assert.equal(
    p.slots.reduce((n, t) => n + t.minutes, 0),
    120,
  );
  assert.ok(
    p.slots.every(
      (t) => t.start + t.minutes <= 1020 && t.start >= 660 && t.area === 1,
    ),
  );
  for (const t of p.slots)
    for (const [a, b] of [
      [750, 795],
      [800, 880],
      [890, 940],
    ])
      assert.ok(t.start >= b || t.start + t.minutes <= a);
  assert.equal(d.tasks.length, 1);
  assert.deepEqual(d.notes, []);
});
test("guide understands a complete request, refuses impossible schedules, and allows adjustment", () => {
  const d = fresh(false);
  const v = say(
    d,
    "Paln a shedule for me to stduy maths tomorrow 9am-11am for 90 minutes, no deadline, 10 min breaks",
  );
  assert.equal(missing(v), "ready");
  assert.equal(v.title, "study maths");
  assert.equal(outline(v, d, day, 520).slots.length, 2);
  const narrow = say(d, "9am to 10am");
  assert.equal(outline(narrow, d, day, 520).slots.length, 0);
  assert.equal(outline(say(d, "30 min"), d, day, 520).slots.length, 1);
  assert.equal(say(d, "Cancel"), undefined);
  assert.equal(d.tasks.length, 0);
});
test("returning users keep routine preferences and can pause to ask for help", () => {
  const d = { ...fresh(false), routine: { ...standard, gap: 15 } };
  say(d, "Schedule study biology tomorrow 10:00-15:00");
  say(d, "How do reminders work?");
  assert.match(d.chat.turns.at(-1).reply, /Background/);
  const v = say(d, "90 min no deadline");
  assert.equal(missing(v), "ready");
  assert.equal(v.routine.gap, 15);
  assert.deepEqual(
    outline(v, d, day, 0).slots.map((t) => t.start),
    [600, 660],
  );
});
test("conversational study requests, calendar lookups and deadline replies", () => {
  const d = fresh(false);
  assert.equal(
    say(d, "I need to study optics tomorrow afternoon for 1 hour").title,
    "study optics",
  );
  assert.equal(missing(say(d, "Show my schedule tomorrow")), "due");
  assert.match(d.chat.turns.at(-1).reply, /No matching tasks/);
  const deadline = shift(day, 2);
  const v = say(d, deadline + " at 4pm");
  assert.equal(v.day, shift(day, 1));
  assert.equal(v.by, 960);
  assert.equal(v.due, deadline);
  assert.equal(missing(say(d, "No")), "ready");
  assert.equal(say(d, "Make a study plan for physics").title, "study physics");
  say(d, "Today morning for 30 min");
  assert.equal(missing(say(d, "no")), "constraints");
});
