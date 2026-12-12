const BLOCKED_STREAM_HOSTS = [
  "flaxfer.lol",
  "flaxer.lol",
  "themoviebox.uk",
  "flaxmovies.xyz",
];

export const isBlockedStreamUrl = (value: string): boolean => {
  try {
    const host = new URL(value).hostname.toLowerCase();
    return BLOCKED_STREAM_HOSTS.some(
      (blocked) => host === blocked || host.endsWith(`.${blocked}`),
    );
  } catch {
    return false;
  }
};
