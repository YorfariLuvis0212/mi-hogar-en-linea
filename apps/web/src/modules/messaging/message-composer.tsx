"use client";

import {
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { CheckIcon } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { AnimatedActionIcon } from "@/components/ui/animated-action-icon";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { initialFormState } from "@/lib/form";
import { sendMessageAction } from "@/modules/messaging/actions";

export function MessageComposer({
  conversationId,
}: {
  conversationId: string;
}) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim() || isPending) return;

    setSent(false);
    setError(null);
    const formData = new FormData();
    formData.set("conversationId", conversationId);
    formData.set("body", body);

    startTransition(async () => {
      try {
        const result = await sendMessageAction(initialFormState, formData);
        if (result.status !== "success") {
          setError(
            result.message ??
              result.fieldErrors?.body?.[0] ??
              "No se pudo enviar el mensaje.",
          );
          return;
        }
        setBody("");
        setSent(true);
      } catch {
        setError("No se pudo enviar el mensaje. Vuelve a intentarlo.");
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="message-composer"
      data-pending={isPending || undefined}
    >
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <label className="sr-only" htmlFor="reply">
        Mensaje
      </label>
      <Textarea
        id="reply"
        className="message-input"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (
            event.key === "Enter" &&
            !event.shiftKey &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        readOnly={isPending}
        rows={1}
        maxLength={2000}
        placeholder="Escribe un mensaje…"
      />
      <div className="message-composer-footer">
        <div className="message-feedback" role="status">
          {sent && (
            <div className="message-confirmation">
              <CheckIcon size={16} aria-hidden="true" />
              Mensaje enviado
            </div>
          )}
        </div>
        <Button type="submit" disabled={isPending || !body.trim()}>
          <AnimatedActionIcon icon="send" animate={isPending} />
          {isPending ? "Enviando…" : "Enviar"}
        </Button>
      </div>
    </form>
  );
}
