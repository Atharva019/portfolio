import test from "node:test";
import assert from "node:assert/strict";
import { project, portfolio, contactAddress } from "../lib/content.ts";
import { projects } from "../lib/projects.ts";

test("existing case studies survive validation, duplicate slugs fail", () => {
  const schema = portfolio.shape.projects;
  assert.deepEqual(schema.parse(projects), projects);
  assert.equal(schema.safeParse([...projects, projects[0]]).success, false);
});

test("untrusted backups cannot introduce executable links or inline markup", () => {
  for (const url of ["javascript:alert(1)", "//untrusted.example", "data:text/html,test"]) {
    assert.equal(project.safeParse({ ...projects[0], repo: url }).success, false);
    assert.equal(project.safeParse({ ...projects[0], videoSrc: url }).success, false);
  }
  const study = { ...projects[0].study, approach: { prose: "Text", diagram: "<script>" } };
  assert.deepEqual(project.parse({ ...projects[0], study }).study.approach, { prose: "Text" });
});

test("only Gmail and Outlook.com mailboxes can request verification", () => {
  for (const domain of ["gmail.com", "outlook.com"]) {
    assert.equal(contactAddress.parse(` Me+test@${domain.toUpperCase()} `), `me+test@${domain}`);
  }
  for (const email of ["bad@@gmail.com", "a@fakegmail.com", "a@outlook.com.example", "a@yahoo.com"]) {
    assert.equal(contactAddress.safeParse(email).success, false);
  }
});

test("old flat skill lists preserve custom skills without adding deleted ones", () => {
  const schema = portfolio.shape.skills;
  const old = ["Python", "Android", "Extra skill", "LLMs"];
  const groups = schema.parse(old);
  assert.deepEqual(groups.flatMap(group => group.items).sort(), old.sort());
  assert.deepEqual(schema.parse(groups), groups);
  assert.deepEqual(schema.parse([]), []);
});

test("uploads accept only supported nonempty images and videos within limits", async () => {
  const { uploadSpec } = await import("../lib/media.ts");
  const mb = 1024 * 1024;
  assert.equal(uploadSpec("video/mp4", 50 * mb).extension, "mp4");
  assert.equal(uploadSpec("video/webm", 50 * mb + 1), null);
  assert.equal(uploadSpec("image/jpeg", 5 * mb).extension, "jpg");
  assert.equal(uploadSpec("image/webp", 5 * mb + 1), null);
  for (const type of ["image/svg+xml", "text/html", "constructor", "../file"]) {
    assert.equal(uploadSpec(type, 1024), null);
  }
  for (const size of [0, -10, 2.5, "10"]) assert.equal(uploadSpec("image/png", size), null);
});

test("Gmail SMTP sends a code over TLS and reports a rejected recipient", async t => {
  const { default: mail } = await import("nodemailer");
  const { sendCode } = await import("../lib/mail.ts");
  const sender = "sender@example.test";
  const recipient = "visitor@example.test";
  let accepted = [recipient];
  t.mock.method(mail, "createTransport", options => {
    assert.equal(options.host, "smtp.gmail.com");
    assert.equal(options.port, 465);
    assert.equal(options.secure, true);
    assert.deepEqual(options.auth, { user: sender, pass: "abcdefghijklmnop" });
    return { sendMail: async message => {
      assert.equal(message.from, sender);
      assert.equal(message.to, recipient);
      assert.match(message.text, /123456.*10 minutes/);
      return { accepted };
    }};
  });
  const send = () => sendCode(sender, "abcd efgh ijkl mnop", recipient, "123456");
  assert.equal(await send(), true);
  accepted = [];
  assert.equal(await send(), false);
});
