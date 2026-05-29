import { useState } from "react";
import { FiZap } from "react-icons/fi";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { generateContent } from "../../services/aiService";
import toast from "react-hot-toast";

interface AIGenerateButtonProps {
  projectId?: string;
  onContentGenerated?: (content: string) => void;
  onContentDiscarded?: () => void;
  onSuggestionGenerated?: (content: string, contentId: string) => void;
  contentType?: "task" | "project";
  optionalText?: string;
  taskTitle?: string;
}

export const AIGenerateButton = ({
  projectId,
  onSuggestionGenerated,
  contentType = "task",
  optionalText,
  taskTitle,
}: AIGenerateButtonProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: () =>
      generateContent({
        projectId,
        optionalText,
        contentType,
        taskTitle: contentType === "task" ? taskTitle : undefined,
      }),
    onSuccess: (data) => {
      onSuggestionGenerated?.(data.content, data.aiContentId);
      toast.success("Contenido generado exitosamente");
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onError: (error: unknown) => {
      const axiosError = error as {
        response?: { status?: number; data?: { message?: string } };
      };
      const status = axiosError?.response?.status;

      if (status === 429) {
        return;
      }

      const message =
        axiosError?.response?.data?.message || "Error al generar contenido";
      toast.error(message);
    },
    onSettled: () => {
      setIsGenerating(false);
    },
  });

  const handleGenerate = () => {
    if (contentType === "task" && !taskTitle?.trim()) {
      toast.error(
        "Por favor, ingresa un título para la tarea antes de generar la descripción"
      );
      return;
    }
    setIsGenerating(true);
    generateMutation.mutate();
  };

  const isDisabled =
    isGenerating || (contentType === "task" && !taskTitle?.trim());

  return (
    <button
      type="button"
      onClick={handleGenerate}
      disabled={isDisabled}
      className="inline-flex items-center gap-2 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-primary-50"
      title={
        contentType === "task" && !taskTitle?.trim()
          ? "Ingresa un título para generar la descripción"
          : undefined
      }
    >
      <FiZap className={`h-3.5 w-3.5 ${isGenerating ? "animate-pulse" : ""}`} />
      {isGenerating ? "Generando..." : "Generar con IA"}
    </button>
  );
};

export const AISuggestion = ({
  content,
  contentId,
  onUse,
  onDiscard,
  onUpdateContent,
}: {
  content: string;
  contentId: string;
  onUse: () => void;
  onDiscard: () => void;
  onUpdateContent: (id: string, used: boolean) => void;
}) => {
  const handleUse = () => {
    onUpdateContent(contentId, true);
    onUse();
  };

  const handleDiscard = () => {
    onUpdateContent(contentId, false);
    onDiscard();
  };

  return (
    <div className="mb-3 mt-3 rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2">
        <div className="rounded-md bg-blue-100 p-1.5">
          <FiZap className="h-3.5 w-3.5 text-blue-600" />
        </div>
        <p className="text-xs font-semibold text-gray-700">Sugerencia de IA</p>
      </div>
      <div className="mb-3 rounded-md border border-blue-100 bg-white p-3">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
          {content}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleUse}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-700"
        >
          Usar sugerencia
        </button>
        <button
          type="button"
          onClick={handleDiscard}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Descartar
        </button>
      </div>
    </div>
  );
};
