import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { getEnvReadiness } from "@/src/env";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  const readiness = getEnvReadiness();
  const requiredReady = readiness.filter((item) => item.required).every((item) => item.configured);

  return (
    <main className="min-h-screen bg-background px-4 py-10 text-foreground">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Badge variant="secondary" className="w-fit">
            Next.js + LINE + MCP
          </Badge>
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-normal">LINE Chatbot Boilerplate</h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Webhook endpoint, LINE reply handlers, and MCP config are ready to connect.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Setup Readiness</CardTitle>
                <CardDescription>Required values are checked without exposing secret content.</CardDescription>
              </div>
              <Badge variant={requiredReady ? "default" : "destructive"} className="gap-1">
                {requiredReady ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {requiredReady ? "Ready" : "Needs env"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border">
              {readiness.map((item, index) => (
                <div key={item.name}>
                  {index > 0 ? <Separator /> : null}
                  <div className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <div className="font-mono text-sm font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.required ? "Required" : "Optional for MCP push examples"}</div>
                    </div>
                    <Badge variant={item.configured ? "secondary" : item.required ? "destructive" : "outline"}>
                      {item.configured ? "Configured" : item.required ? "Missing" : "Optional"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <a href="/api/health" className={buttonVariants({ variant: "default" })}>
                Health
              </a>
              <a href="/api/line/webhook" className={buttonVariants({ variant: "outline" })}>
                Webhook Info
              </a>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
