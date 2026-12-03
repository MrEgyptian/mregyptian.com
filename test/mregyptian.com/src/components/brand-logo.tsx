import Image from "next/image";

export function BrandLogo({
  className,
  priority = false,
}: {
  className: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo.png#v=1"
      alt=""
      width={300}
      height={109}
      priority={priority}
      className={className}
    />
  );
}
