import { redirect } from "next/navigation";

// 데모 로그인은 닉네임만 받으므로 가입 화면이 따로 없다. 예전 주소는 로그인으로 보낸다.
export default function SignupPage() {
  redirect("/login");
}
