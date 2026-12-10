import { RoleProtoBar } from "@/components/shell/RoleProtoBar";

export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return (
    <>
      <RoleProtoBar />
      {children}
    </>
  );
}
