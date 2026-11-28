import { createApp } from "./src/app.js";
import {
  buildCalendarEventBody,
  buildDemoEvent,
} from "./src/services/calendarService.js";
import {
  getInvalidDetailsError,
  getMissingDetails,
  parseMeetingRequest,
  updateMeetingDetails,
} from "./src/services/meetingParser.js";

let failures = 0;
function check(name, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    console.log(`OK   ${name}`);
  } else {
    failures++;
    console.log(`FAIL ${name}\n  actual:   ${a}\n  expected: ${e}`);
  }
}

createApp();
console.log("OK   app wiring");

// 1. Taskdakı ssenari: "3 dekabr saat 10:30-da Aysellə 45 dəqiqəlik Google Meet görüşü yarat"
const d1 = parseMeetingRequest(
  "3 dekabr saat 10:30-da Aysellə 45 dəqiqəlik Google Meet görüşü yarat"
);
check("scenario.title", d1.title, "Aysel ilə görüş");
check("scenario.time", d1.time, "10:30");
check("scenario.duration", d1.duration, 45);
check("scenario.participant", d1.participant, "Aysel");
check("scenario.platform", d1.platform, "Google Meet");
check("scenario.date", d1.date, "2026-12-03");
check("scenario.email", d1.email, null);
check("scenario.missing", getMissingDetails(d1), [
  "İştirakçının e-poçt ünvanı nədir? (dəvət üçün)",
]);

// 2. E-poçt əmrdə varsa soruşulmamalıdır
const d2 = parseMeetingRequest(
  "sabah saat 14:00-da Aysellə 30 dəqiqəlik zoom görüşü yarat, e-poçt aysel@example.com"
);
check("email.from-command", d2.email, "aysel@example.com");
check("email.platform", d2.platform, "Zoom");

// 3. Dəqiqləşdirmə cavabları bütün sahələri doldurmalıdır
let d3 = parseMeetingRequest("görüş yarat");
check("empty.missing-count", getMissingDetails(d3).length, 6);
d3 = updateMeetingDetails(d3, "sabah");
check("update.date", d3.date, "2026-11-29");
d3 = updateMeetingDetails(d3, "saat 10:30-da");
check("update.time", d3.time, "10:30");
d3 = updateMeetingDetails(d3, "Aysel");
check("update.participant", d3.participant, "Aysel");
d3 = updateMeetingDetails(d3, "aysel@example.com");
check("update.email", d3.email, "aysel@example.com");
d3 = updateMeetingDetails(d3, "45 dəqiqə");
check("update.duration", d3.duration, 45);
d3 = updateMeetingDetails(d3, "google meet");
check("update.platform", d3.platform, "Google Meet");
check("update.missing-now", getMissingDetails(d3), []);

// 4. Fiziki ünvan
const d4 = parseMeetingRequest("sabah saat 12-də ofisdə Tural ilə görüş");
check("location.ofis", d4.location, "Ofis");
check("location.platform-null", d4.platform, null);

// 4b. "Google" sözü iştirakçı kimi tanınmamalıdır
const d4b = parseMeetingRequest(
  "sabah saat 10:30-da 30 dəqiqəlik google meet görüş yarat"
);
check("no-participant.goog", d4b.participant, null);
check("no-participant.platform", d4b.platform, "Google Meet");

// 4c. Ad AZ hərfi ilə başlayanda
const d4c = parseMeetingRequest("sabah saat 10:00-da Şahinlə 30 dəqiqəlik zoom görüş yarat");
check("az-letter.name", d4c.participant, "Şahin");

// 5. Event gövdəsi: attendees + Meet
const body = buildCalendarEventBody({
  title: "Aysel ilə görüş",
  date: "2026-12-03",
  time: "10:30",
  duration: 45,
  participant: "Aysel",
  email: "aysel@example.com",
  platform: "Google Meet",
  location: null,
});
check("event.attendees", body.attendees, [{ email: "aysel@example.com" }]);
check("event.has-conference", Boolean(body.conferenceData), true);
check("event.timezone", body.start.timeZone, "Asia/Baku");

// 6. Fiziki görüşdə Meet linki yoxdur, location var
const bodyPhysical = buildCalendarEventBody({
  title: "Görüş",
  date: "2026-12-03",
  time: "10:30",
  duration: 30,
  participant: "Tural",
  email: "tural@example.com",
  platform: null,
  location: "Ofis",
});
check("physical.location", bodyPhysical.location, "Ofis");
check("physical.no-conference", bodyPhysical.conferenceData, undefined);

// 7. Demo event
const demo = buildDemoEvent({
  title: "Aysel ilə görüş",
  date: "2026-12-03",
  time: "10:30",
  duration: 45,
  participant: "Aysel",
  email: "aysel@example.com",
  platform: "Google Meet",
  location: null,
});
check("demo.flag", demo.demo, true);
check("demo.id-prefix", demo.id.startsWith("demo-"), true);
check("demo.meet", demo.hangoutLink.startsWith("https://meet.google.com/demo-"), true);

// 8. Validasiya
check("invalid.empty", getInvalidDetailsError({}), "Tarix, saat və müddət məlumatlarını yoxla.");
check(
  "invalid.ok",
  getInvalidDetailsError({ date: "2026-12-03", time: "10:30", duration: 30 }),
  null
);

if (failures > 0) {
  console.log(`${failures} test FAILED`);
  process.exitCode = 1;
} else {
  console.log("ALL TESTS PASSED");
}
