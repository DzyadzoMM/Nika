import { authConfig } from "@/configs/auth";
import { getServerSession } from "next-auth";
import Image from "next/image";

export default async function ProfilePage() {
  const session = await getServerSession(authConfig);

  // визначаємо джерело картинки
  const imageSrc =
    session?.user?.image && session.user.image.startsWith("http")
      ? session.user.image
      : "/images/default-avatar.png";

  return (
    <>
      <h1>Profile</h1>
      <p>{session?.user?.name}</p>
      <Image
        src={imageSrc}
        width={150}
        height={150}
        alt={session?.user?.name || "User avatar"}
      />
    </>
  );
}
