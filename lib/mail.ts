import nodemailer from "nodemailer";

export async function sendCode(user: string, password: string, email: string, code: string) {
  const smtp = nodemailer.createTransport({
    host: "smtp.gmail.com", port: 465, secure: true,
    auth: { user, pass: password.replace(/\s/g, "") },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
  });
  const result = await smtp.sendMail({
    from: user, to: email, subject: "Your portfolio contact code",
    text: `Your verification code is ${code}. It expires in 10 minutes. If you didn't request it, ignore this email.`,
  });
  return result.accepted.length === 1;
}
