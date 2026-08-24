import { getCompanyName } from "@/lib/site";

type LogoProps = {
  className?: string;
};

/**
 * Fichier du picto : public/logo.svg
 * Pour un PNG : placez public/logo.png puis changez LOGO_SRC en "/logo.png"
 */
const LOGO_SRC = "/logo.png";

export function Logo({ className = "" }: LogoProps) {
  const name = getCompanyName();

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={LOGO_SRC}
        alt=""
        width={36}
        height={36}
        className="h-9 w-9 shrink-0 rounded-[11px] object-cover drop-shadow-[0_0_10px_rgba(255,255,0,0.65)]"
      />
      <span className="text-[1.35rem] font-black leading-none tracking-tight text-white">{name}</span>
    </span>
  );
}
