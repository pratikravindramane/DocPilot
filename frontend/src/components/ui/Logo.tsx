import { Icon } from "./Icon";

export function LogoMark({ size = 18 }: { size?: number }) {
  return (
    <span className="grid aspect-square shrink-0 place-items-center rounded-[30%] bg-linear-to-br from-accent to-accent-2 p-[7px] text-white">
      <Icon name="logo" size={size} />
    </span>
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 text-[17px] font-bold">
      <LogoMark />
      DocPilot
    </div>
  );
}