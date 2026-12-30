declare function proxyConfig(name: string): Record<
  string,
  {
    target: string;
    secure: boolean;
    changeOrigin: boolean;
  }
>;
export = proxyConfig;
