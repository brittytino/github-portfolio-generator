import Link from "next/link";
import QRCode from "qrcode";

import { publishPortfolioAction, unpublishPortfolioAction } from "@/app/actions";
import { ActionButton } from "@/components/dashboard/action-button";
import { Checklist } from "@/components/dashboard/checklist";
import { CopyButton } from "@/components/dashboard/copy-button";
import { Card } from "@/components/ui/card";
import { requireUser } from "@/lib/dashboard";
import { getChecklist } from "@/lib/portfolio-view";
import { getPortfolioByUserId, getProjectsByUserId } from "@/lib/repositories";
import { siteUrl } from "@/lib/site";

export default async function DeployPage() {
  const user = await requireUser();
  const [portfolio, projects] = await Promise.all([
    getPortfolioByUserId(user.id),
    getProjectsByUserId(user.id)
  ]);

  const isPublished = portfolio?.is_published ?? false;
  const liveUrl = `${siteUrl}/${user.username}`;
  const qrCode = await QRCode.toDataURL(liveUrl, { width: 480, margin: 2 });
  const text = encodeURIComponent("Take a look at my developer portfolio");
  const url = encodeURIComponent(liveUrl);
  const shareLinks = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${url}` },
    { label: "X", href: `https://x.com/intent/post?text=${text}&url=${url}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${url}` }
  ];

  return (
    <div className="space-y-6">
      <Card className="hover:translate-y-0">
        <h2 className="text-xl font-semibold">{isPublished ? "Your portfolio is live" : "Publish your portfolio"}</h2>
        <p className="mt-1 break-all text-sm text-muted">{liveUrl}</p>
        <div className="my-6">
          <Checklist items={getChecklist(user, projects)} />
        </div>
        <div className="flex flex-wrap gap-3">
          {isPublished ? (
            <>
              <Link
                href={`/${user.username}`}
                prefetch={false}
                target="_blank"
                className="inline-flex h-11 items-center rounded-2xl bg-primary px-5 text-sm font-medium text-primary-foreground"
              >
                View live portfolio
              </Link>
              <ActionButton action={unpublishPortfolioAction} variant="secondary">
                Unpublish
              </ActionButton>
            </>
          ) : (
            <>
              <ActionButton action={publishPortfolioAction}>Publish</ActionButton>
              <Link
                href={`/${user.username}/preview`}
                prefetch={false}
                target="_blank"
                className="inline-flex h-11 items-center rounded-2xl border border-border px-5 text-sm font-medium"
              >
                Preview
              </Link>
            </>
          )}
        </div>
      </Card>

      {isPublished ? (
        <Card className="hover:translate-y-0">
          <h2 className="text-xl font-semibold">Share</h2>
          <div className="mt-5 flex flex-wrap gap-8">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCode} alt={`QR code for ${liveUrl}`} width={180} height={180} className="rounded-xl" />
              <a href={qrCode} download={`${user.username}-qr.png`} className="mt-2 inline-block text-sm underline underline-offset-4">
                Download QR code
              </a>
            </div>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <CopyButton text={liveUrl} label="Copy link" />
                <CopyButton
                  text={`[![Portfolio](https://img.shields.io/badge/Portfolio-visit-2ea44f)](${liveUrl})`}
                  label="Copy README badge"
                />
              </div>
              <p className="flex flex-wrap gap-4 text-sm">
                {shareLinks.map((share) => (
                  <a key={share.label} href={share.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                    Share on {share.label}
                  </a>
                ))}
              </p>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
