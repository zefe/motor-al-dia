// Barra «Ver como» con el rol de la cookie (request-time): va detrás de <Suspense>.
import { Suspense } from "react";
import { ProtoBar, ProtoBarPlaceholder } from "@/components/shell/ProtoBar";
import { getRole } from "@/lib/session";

export function RoleProtoBar() {
  return (
    <Suspense fallback={<ProtoBarPlaceholder />}>
      <Bar />
    </Suspense>
  );
}

async function Bar() {
  const role = await getRole();
  return <ProtoBar role={role} />;
}
