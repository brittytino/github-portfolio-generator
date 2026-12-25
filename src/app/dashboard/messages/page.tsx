import { MessageList } from "@/components/dashboard/message-list";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/dashboard";
import { getMessages } from "@/lib/repositories";

export default async function MessagesPage() {
  const user = await requireUser();
  const messages = await getMessages(user.id);

  return (
    <div className="space-y-4">
      <Card className="hover:translate-y-0">
        <h2 className="text-xl font-semibold">Messages</h2>
        <p className="mt-1 text-sm text-muted">
          {messages.length > 0
            ? "Sent through the contact form on your portfolio."
            : "Nothing here yet. Messages from your portfolio's contact form will appear on this page."}
        </p>
      </Card>
      <MessageList messages={messages} />
    </div>
  );
}
