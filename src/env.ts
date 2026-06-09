export type AppEnv = {
  lineChannelAccessToken: string;
  lineChannelSecret: string;
  destinationUserId?: string;
  port: number;
};

export type EnvReadinessItem = {
  name: "LINE_CHANNEL_ACCESS_TOKEN" | "LINE_CHANNEL_SECRET" | "DESTINATION_USER_ID";
  required: boolean;
  configured: boolean;
};

type RawEnv = Record<string, string | undefined>;

const REQUIRED_ENV = ["LINE_CHANNEL_ACCESS_TOKEN", "LINE_CHANNEL_SECRET"] as const;

function hasValue(value: string | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function parseEnv(rawEnv: RawEnv = process.env): AppEnv {
  const missing = REQUIRED_ENV.filter((name) => !hasValue(rawEnv[name]));

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  return {
    lineChannelAccessToken: rawEnv.LINE_CHANNEL_ACCESS_TOKEN as string,
    lineChannelSecret: rawEnv.LINE_CHANNEL_SECRET as string,
    destinationUserId: hasValue(rawEnv.DESTINATION_USER_ID) ? rawEnv.DESTINATION_USER_ID : undefined,
    port: Number.parseInt(rawEnv.PORT ?? "3000", 10)
  };
}

export function getEnvReadiness(rawEnv: RawEnv = process.env): EnvReadinessItem[] {
  return [
    {
      name: "LINE_CHANNEL_ACCESS_TOKEN",
      required: true,
      configured: hasValue(rawEnv.LINE_CHANNEL_ACCESS_TOKEN)
    },
    {
      name: "LINE_CHANNEL_SECRET",
      required: true,
      configured: hasValue(rawEnv.LINE_CHANNEL_SECRET)
    },
    {
      name: "DESTINATION_USER_ID",
      required: false,
      configured: hasValue(rawEnv.DESTINATION_USER_ID)
    }
  ];
}
