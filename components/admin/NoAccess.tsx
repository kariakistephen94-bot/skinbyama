import { Logo } from "@/components/layout/Logo";
import { SignOutButton } from "./SignOutButton";

export function NoAccess({ email }: { email: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-bone px-5">
      <div className="max-w-sm text-center">
        <Logo className="mx-auto w-[120px]" />
        <h1 className="display mt-10 text-[2.2rem]">No admin access</h1>
        <p className="mt-3 text-[14px] text-clay">
          {email} is signed in but isn&apos;t a store admin. Ask the store owner to run <code className="text-ink">npm run admin:create -- {email}</code>.
        </p>
        <div className="mt-8 flex justify-center"><SignOutButton className="btn-ghost h-11 px-6 text-[12px]" /></div>
      </div>
    </div>
  );
}
