import { User } from "reicon-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

/** อวตารของผู้ใช้ (ไม่มีรูป ใช้ไอคอนบนพื้นสีแท็กฟ้า) */
export function ProfileAvatar({
  size = "default",
  className,
}: {
  size?: "xs" | "sm" | "default" | "lg";
  className?: string;
}) {
  return (
    <Avatar size={size} className={className}>
      <AvatarFallback className="bg-tag-blue text-tag-blue-foreground">
        <User weight="Filled" />
      </AvatarFallback>
    </Avatar>
  );
}
