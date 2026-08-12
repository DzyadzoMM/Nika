import GitHubButton from "@/components/GitHubButton";
import GoogleButton from "@/components/GoogleButton";
import SigninForm from "@/components/SigninForm";
import SignupForm from "@/components/SignupForm";

export const dynamic = "force-dynamic";

export default async function Signin() {
    return (
        <>
            <h1>Вхід</h1>
            <GoogleButton />
            <GitHubButton />
            <SigninForm />

            <h2>Реєстрація</h2>
            <SignupForm />
        </>
    )
}
