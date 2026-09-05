"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Seeds a demo account so the application is explorable immediately after
 * setup. All scan analytics generated here are clearly synthetic — they are
 * timestamped in the past and exist only so the Analytics dashboard has
 * something to chart on a completely fresh database. Real usage will
 * accumulate real QrScan rows from actual /q/:id redirects.
 */
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const email = "demo@qrforge.app";
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
        console.log("Demo user already exists — skipping seed.");
        return;
    }
    const passwordHash = await bcryptjs_1.default.hash("Demo1234", 12);
    const user = await prisma.user.create({
        data: {
            name: "Demo User",
            email,
            passwordHash,
            company: "QRForge Demo Co.",
            userType: "business",
            emailVerified: true,
            onboardingComplete: true,
        },
    });
    const folder = await prisma.qrFolder.create({ data: { name: "Marketing", userId: user.id } });
    const campaign = await prisma.qrCampaign.create({
        data: {
            name: "Summer Launch Campaign",
            description: "Demo campaign seeded for exploring campaign analytics.",
            ownerUserId: user.id,
            startDate: new Date(Date.now() - 20 * 86400000),
            endDate: new Date(Date.now() + 40 * 86400000),
            targetAudience: "Existing customers",
        },
    });
    const staticQr = await prisma.qrCode.create({
        data: {
            name: "QRForge Landing Page",
            type: "URL",
            mode: "STATIC",
            status: "ACTIVE",
            content: JSON.stringify({ url: "https://example.com" }),
            style: JSON.stringify({ fgColor: "#4F46E5", bgColor: "#FFFFFF", dotStyle: "rounded", eyeStyle: "rounded", errorCorrection: "M" }),
            userId: user.id,
            folderId: folder.id,
            campaignId: campaign.id,
        },
    });
    const dynamicQr = await prisma.qrCode.create({
        data: {
            name: "Restaurant Menu (Table 12)",
            type: "MENU",
            mode: "DYNAMIC",
            status: "ACTIVE",
            content: JSON.stringify({ menuUrl: "https://example.com/menu", tableNumber: "12" }),
            style: JSON.stringify({ fgColor: "#111827", bgColor: "#FFFFFF", dotStyle: "classy-rounded", eyeStyle: "circle", errorCorrection: "H", frame: "label-bottom", label: "Scan for Menu" }),
            userId: user.id,
            campaignId: campaign.id,
        },
    });
    await prisma.qrDestination.create({ data: { qrCodeId: dynamicQr.id, url: "https://example.com/menu" } });
    await prisma.qrVersion.create({ data: { qrCodeId: dynamicQr.id, versionNo: 1, url: "https://example.com/menu", note: "Initial destination" } });
    await prisma.qrHistoryEvent.create({ data: { qrCodeId: dynamicQr.id, action: "CREATED" } });
    await prisma.qrHistoryEvent.create({ data: { qrCodeId: staticQr.id, action: "CREATED" } });
    // Seed a small amount of clearly-synthetic scan history so Analytics has
    // something to visualize on first login.
    const devices = ["mobile", "desktop", "tablet"];
    const browsers = ["Chrome", "Safari", "Firefox"];
    const oses = ["iOS", "Android", "Windows", "macOS"];
    const countries = ["US", "GB", "IN", "DE"];
    for (let i = 0; i < 45; i++) {
        const daysAgo = Math.floor(Math.random() * 14);
        await prisma.qrScan.create({
            data: {
                qrCodeId: dynamicQr.id,
                scannedAt: new Date(Date.now() - daysAgo * 86400000 - Math.random() * 86400000),
                deviceType: devices[Math.floor(Math.random() * devices.length)],
                browser: browsers[Math.floor(Math.random() * browsers.length)],
                os: oses[Math.floor(Math.random() * oses.length)],
                country: countries[Math.floor(Math.random() * countries.length)],
                ipHash: `demo_${i}`,
            },
        });
    }
    const brandKit = await prisma.brandKit.create({
        data: {
            name: "Primary Brand",
            userId: user.id,
            primaryColor: "#4F46E5",
            secondaryColor: "#7C3AED",
            defaultCta: "Scan to Connect",
            isDefault: true,
        },
    });
    console.log("✅ Seed complete.");
    console.log("   Demo login: demo@qrforge.app / Demo1234");
    console.log(`   Created folder ${folder.id}, campaign ${campaign.id}, brand kit ${brandKit.id}`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map