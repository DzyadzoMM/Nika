"use client"
import { useSession, signIn, signOut } from "next-auth/react";
import Link from "next/link";

export default function Header(){
    const session = useSession();
    console.log(session);
    return(
        <>
            <h1>Hello</h1>
            {session?.data && (
                <Link href="/profile">Profile</Link>
            )}
             {session?.data ? (
                <Link href="#" onClick={()=> signOut({callbackUrl:"/"})}>Sing Out</Link>) 
                :( <Link href="/api/auth/signin">Sing In</Link>)
            }
        </>
    );
}