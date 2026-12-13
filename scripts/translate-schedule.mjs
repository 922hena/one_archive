import fs from "fs";

const path = new URL("../schedule.js", import.meta.url);
let s = fs.readFileSync(path, "utf8");

const pairs = [
  ["Signed in as ${user.email}.", "${user.email}(으)로 로그인했습니다."],
  ['"Signed in."', '"로그인되었습니다."'],
  [
    "Your email is confirmed and you are signed in.",
    "이메일이 확인되어 로그인되었습니다."
  ],
  [
    "Couldn't reach the server. Check the address and try again.",
    "서버에 연결하지 못했습니다. 주소를 확인하고 다시 시도해 주세요."
  ],
  [
    "Please confirm your email first. Click the link in the email we sent, then log in again.",
    "먼저 이메일을 확인해 주세요. 보낸 메일의 링크를 누른 뒤 다시 로그인해 주세요."
  ],
  ["The email or password is incorrect.", "이메일 또는 비밀번호가 올바르지 않습니다."],
  [
    "Too many requests. Please wait a moment and try again.",
    "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요."
  ],
  ["The password must be at least 6 characters.", "비밀번호는 6자 이상이어야 합니다."],
  [
    "This password is easy to guess or has been leaked before. Please choose another one.",
    "추측하기 쉽거나 유출된 적 있는 비밀번호입니다. 다른 비밀번호를 선택해 주세요."
  ],
  [
    "This email is already registered. Please log in.",
    "이미 가입된 이메일입니다. 로그인해 주세요."
  ],
  [
    "Choose a password different from your current one.",
    "지금과 다른 비밀번호를 선택해 주세요."
  ],
  [
    "The reset link has expired. Please request a new password reset email.",
    "재설정 링크가 만료되었습니다. 새 비밀번호 재설정 메일을 요청해 주세요."
  ],
  [
    "Couldn't save the new password. Please try again.",
    "새 비밀번호를 저장하지 못했습니다. 다시 시도해 주세요."
  ],
  [
    "Couldn't send the reset email. Check the email address and try again.",
    "재설정 메일을 보내지 못했습니다. 이메일 주소를 확인하고 다시 시도해 주세요."
  ],
  [
    "Couldn't complete signup. Check what you entered and try again.",
    "회원가입을 완료하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요."
  ],
  [
    "Couldn't log in. Check your email and password.",
    "로그인하지 못했습니다. 이메일과 비밀번호를 확인해 주세요."
  ],
  [
    "We sent a confirmation email. Click the link in it, then log in.",
    "확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요."
  ],
  [
    "First enter the email of the account whose password you want to reset.",
    "비밀번호를 재설정할 계정의 이메일을 먼저 입력해 주세요."
  ],
  [
    "If this email is registered, a password reset email is on its way. Click the link in it to set a new password.",
    "등록된 이메일이라면 비밀번호 재설정 메일이 발송됩니다. 메일의 링크로 새 비밀번호를 설정하세요."
  ],
  ["The two passwords don't match.", "두 비밀번호가 일치하지 않습니다."],
  [
    "New password saved. Use it the next time you log in.",
    "새 비밀번호를 저장했습니다. 다음 로그인부터 사용하세요."
  ],
  [
    "Couldn't reach the server. Please try again.",
    "서버에 연결하지 못했습니다. 다시 시도해 주세요."
  ],
  ["Couldn't log out. Please try again.", "로그아웃하지 못했습니다. 다시 시도해 주세요."],
  [
    "Use only the public Publishable key. Secret keys are not used.",
    "공개 Publishable 키만 사용하세요. Secret 키는 쓰지 않습니다."
  ],
  [
    "Add the Project URL and Publishable key to config.js, then reload.",
    "config.js에 Project URL과 Publishable 키를 넣은 뒤 새로고침하세요."
  ],
  [
    "Put the public key in the Publishable key field of config.js, then reload.",
    "config.js의 Publishable 키 칸에 공개 키를 넣은 뒤 새로고침하세요."
  ],
  [
    "The email link has expired or was already used. Please request a new email.",
    "이메일 링크가 만료되었거나 이미 사용되었습니다. 새 메일을 요청해 주세요."
  ]
];

for (const [from, to] of pairs) {
  if (!s.includes(from)) {
    console.log("MISSING:", from.slice(0, 80));
    continue;
  }
  s = s.split(from).join(to);
}

fs.writeFileSync(path, s);
console.log("schedule.js updated");
