declare module "qrcode" {
  const QRCode: {
    create: (...args: any[]) => any;
  };
  export default QRCode;
}

declare module "ua-parser-js" {
  export class UAParser {
    constructor(userAgent?: string);
    getDevice(): { type?: string };
    getBrowser(): { name?: string };
    getOS(): { name?: string };
  }
}
