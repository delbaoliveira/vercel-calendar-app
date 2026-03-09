import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="flex items-center justify-center min-h-[80vh]">
      <SignUp />
    </main>
  );
}
