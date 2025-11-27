"use client";

import { useState } from "react";
import {
  ExternalLink,
  MoreHorizontal,
  Trash2,
  Settings,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import type { LinkHub } from "@/lib/types";
import Image from "next/image"; // <-- IMPORTANTE

interface CustomLinkHubCardProps {
  linkHub: LinkHub & { _count?: { links: number } };
  onUpdate: () => void;
}

export default function CustomLinkHubCard({
  linkHub,
  onUpdate,
}: CustomLinkHubCardProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/linkhubs/${linkHub.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Linkz deleted successfully");
        onUpdate();
      } else {
        const error = await response.json();
        toast.error(error.error || "Failed to delete Linkz");
      }
    } catch (error) {
      console.error("Failed to delete Linkz:", error);
      toast.error("Failed to delete Linkz");
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleStatus = async () => {
    try {
      const response = await fetch(`/api/linkhubs/${linkHub.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !linkHub.isActive }),
      });

      if (response.ok) {
        toast.success(
          `LinkHub ${!linkHub.isActive ? "activated" : "deactivated"}`
        );
        onUpdate();
      } else {
        toast.error("Failed to update Linkz status");
      }
    } catch (error) {
      console.error("Failed to update Linkz status:", error);
      toast.error("Failed to update Linkz status");
    }
  };

  const linkCount = linkHub._count?.links || 0;

  return (
    <Card className="bg-muted/20 dark:border-muted/40 border-muted shadow-lg transition-all duration-200 group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">

            {/* ---------------- AVATAR CORRIGIDO ---------------- */}
            <Image
              src={
                linkHub.avatar && !linkHub.avatar.startsWith("http")
                  ? linkHub.avatar
                  : "/placeholder.svg"
              }
              alt={linkHub.name}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover"
            />

            <div className="min-w-0 flex-1">
              <h3 className="font-semibold truncate">{linkHub.name}</h3>
              <a
                target="_blank"
                href={`${process.env.NEXT_PUBLIC_APP_URL}/${linkHub.slug}`}
              >
                <code className="text-xs cursor-pointer text-primary hover:underline">
                  {process.env.NEXT_PUBLIC_APP_URL}/{linkHub.slug}
                </code>
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center space-x-2">
            <Badge
              variant={linkHub.isActive ? "default" : "secondary"}
              className="text-xs"
            >
              {linkHub.isActive ? (
                <>
                  <Eye className="w-3 h-3 mr-1" />
                  Ativo
                </>
              ) : (
                <>
                  <EyeOff className="w-3 h-3 mr-1" />
                  Inativo
                </>
              )}
            </Badge>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={toggleStatus}>
                  {linkHub.isActive ? (
                    <>
                      <EyeOff className="w-4 h-4 mr-2" />
                      Desativar
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4 mr-2" />
                      Ativar
                    </>
                  )}
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <a
                    href={`/${linkHub.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Live
                  </a>
                </DropdownMenuItem>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem
                      className="text-red-600 focus:text-red-600"
                      onSelect={(e) => e.preventDefault()}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Eliminar
                    </DropdownMenuItem>
                  </AlertDialogTrigger>

                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Eliminar Linkz</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tens a certeza que queres eliminar o Linkz {linkHub.name}?  
                        Esta ação eliminará permanentemente o Linkz e todos os seus links.
                      </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        {isDeleting ? "A Eliminar..." : "Eliminar"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {linkHub.bio && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {linkHub.bio}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>
              {linkCount} {linkCount === 1 ? "link" : "links"}
            </span>
          </div>

          <Button
            size="sm"
            onClick={() => router.push(`/dashboard/links/${linkHub.id}`)}
          >
            <Settings className="w-4 h-4 mr-1" />
            Gerir
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
