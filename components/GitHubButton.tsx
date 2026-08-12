'use client'

import { signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"

export default function GitHubButton (){
    const searchParams = useSearchParams()
    const callbackUrl = searchParams.get('callbackUrl') || '/profile';
    return(
        <button onClick={()=>signIn('github', {callbackUrl})}>
            GitHub
        </button>
    )
}