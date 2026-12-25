import { loadConfig } from "@gis/config";
import {
  addLicenseKeys,
  addStock,
  adminCancelOrder,
  clearChatClutter,
  enqueueTelegramMessage,
  BOT_ADMIN_MEMBERS_KEY,
  adminDeleteProduct,
  adjustUserWallet,
  resolveUserByTelegramId,
  setUserPrice,
  setUserPricePermanent,
  removeUserPrice,
  listProductUserPrices,
  setProductPinRank,
  setProductPublicPrice,
  setProductFulfillmentMode,
  setProductPasswordChange,
  setProductWarranty,
  setProductReusableSecret,
  setProductReusableStock,
  setProductManualStock,
  getProductReusableSecret,
  setTranslateCreds,
  getTranslateProvider,
  testTranslation,
  countPendingResellerApplications,
  listResellerApplications,
  reviewResellerApplication,
  revokeResellerApproval,
  createResellerInvite,
  listResellerInvites,
  revokeResellerInvite,
  resellerInviteUrl,
  getResellerGate,
  setResellerGate,
  markCustomerInputDone,
  setProductCustomerInputLabel,
  setProductWarrantyHours,
  setVariantValidityHours,
  listReplacementRequests,
  getReplacementRequest,
  approveReplacement,
  approveReplacementsForOrder,
  rejectReplacement,
  adminListTickets,
  adminGetTicket,
  adminReplyTicket,
  setTicketStatus,
  issueReplacementFromTicket,
  openTicketCount,
  getTicketProof,
  profitReport,
  thinMarginProducts,
  setVariantCost,
  getMarginFloorBp,
  setMarginFloorBp,
  reconcile,
  qualityReport,
  getQualityConfig,
  saveQualityConfig,
  getRecoveryConfig,
  saveRecoveryConfig,
  adminTotpRequired,
  adminTotpState,
  beginAdminTotp,
  confirmAdminTotp,
  checkAdminTotp,
  disableAdminTotp,
  sendResellerStatements,
  findTicketByOrderItem,
  listPendingManualItems,
  manualFulfillItem,
  type PriceChannel,
  createApiKey,
  listApiKeys,
  setApiKeyScopes,
  getButtonConfig,
  setButton,
  verifyAdminPasscode,
  setAdminPasscode,
  isAdminPasscodeConfigured,
  getSalesDashboard,
  adminRefundOrder,
  adminReplaceOrderItem,
  getReferralConfig,
  setReferralRate,
  setReferralCommissionMonths,
  milestoneDashboard,
  campaignTemplates,
  sendCampaign,
  setMilestoneConfig,
  addMilestoneTier,
  removeMilestoneTier,
  runReferralMilestones,
  setBnplLimit,
  adjustBnplLimit,
  settleBnplManual,
  getBnplStatus,
  getCustomEmojiRegistry,
  setCustomEmojiEntry,
  removeCustomEmojiEntry,
  pruneCustomEmojiEntries,
  setUiEmoji,
  uiEmojiName,
  UI_GLYPH_LABELS,
  PLAIN,
  dmUser,
  setWebAdminPassword,
  getDeliveryInstructions,
  setDeliveryInstructions,
  BUTTON_LABEL_KEYS,
  type ButtonLabelKey,
  revokeApiKey,
  getApiKeyAdmin,
  resetResellerSellPrices,
  reactivateApiKey,
  announceProduct,
  announceFlashSale,
  clearFlashSale,
  confirmManualPayment,
  createCategoryQuick,
  listCategoriesAdmin,
  getShopHomeCategoryIds,
  toggleShopHomeCategory,
  listProductsForCategorising,
  productIdsForCategorising,
  bulkSetCategory,
  setCategoryEmoji,
  renameCategory,
  setCategoryActive,
  deleteCategory,
  createProductFull,
  getAdminOrder,
  groupOrderLines,
  holdOrderForReview,
  getHideSoldOut,
  setHideSoldOut,
  adminRevealOrder,
  searchOrders,
  listUserOrders,
  splitCredential,
  isDeliveredLink,
  type BlockedStockLine,
  getAdminStats,
  rejectManualOrder,
  getRedis,
  listPendingPaymentOrders,
  listProductsBrief,
  listProductsPage,
  getProductBriefById,
  listRecentOrders,
  listCategoriesBrief,
  listPostTargets,
  listVariantsBrief,
  postProductToGroups,
  removePostTarget,
  sendBroadcast,
  scheduleBroadcast,
  setFlashSale,
  setProductImage,
  getWallet as getWalletSummary,
  setCustomEmojiEntries,
  findWalletMismatches,
  repairWalletLedger,
  getAutoEmojiConfig,
  setAutoEmojiConfig,
  premiumGlyphMap,
  invalidatePremiumGlyphMap,
  BOT_UI_GLYPHS,
  entitiesToTelegramHtml,
  looksLikeTelegramHtml,
  plainDescription,
  sanitizeTelegramHtml,
  type TgEntity,
  hostImageFromUrl,
  setProductName,
  setProductDescription,
  setProductActivationGuide,
  getChannelsConfig,
  setChannelsConfig,
  FEED_EMOJI_SLOTS,
  FEED_RATES,
  cleanFeedEmoji,
  sampleFeedTexts,
  type FeedEmojiSlot,
  addLinkedChat,
  removeLinkedChat,
  getShopWebsite,
  webShopBaseUrl,
  loadMailSettings,
  saveMailSettings,
  getStartEffect,
  setStartEffect,
  MESSAGE_EFFECTS,
  effectId,
  directMailDnsRecords,
  serverPtr,
  sendMailNow,
  checkMailDomain,
  getGoogleCreds,
  saveGoogleCreds,
  emailLoginAvailable,
  isWebShopUrl,
  setShopWebsite,
  setProductWebsite,
  buildFullBackup,
  getProductWebImages,
  addProductWebImage,
  editProductWebImages,
  getWebShopEnabled,
  setWebShopEnabled,
  getUiLabels,
  setUiLabel,
  setProductPremiumIcon,
  getProductWebsite,
  normalizeWebsiteUrl,
  type LinkedChat,
  setProductSection,
  getProductSections,
  getProductSectionDefaults,
  setProductSectionDefault,
  PRODUCT_SECTION_OFF,
  setProductButton,
  setProductStatus,
  setProductBulkTiers,
  convertMinor,
  testBinanceApi,
  setBinanceCreds,
  CRYPTO_NETWORKS,
  getEnabledCryptoNetworks,
  toggleCryptoNetwork,
  getNowPaymentsCreds,
  setNowPaymentsCreds,
  clearNowPaymentsCreds,
  testNowPayments,
  getPaymentRails,
  setPaymentRails,
  getRenewalConfig,
  setRenewalConfig,
  getComboConfig,
  setComboConfig,
  getRiskConfig,
  setRiskConfig,
  getAlwaysAdminId,
  getAlwaysAdminHandle,
  setAlwaysAdmin,
  getMiniAppConfig,
  setMiniAppEnabled,
  miniAppUrl,
  miniAppReachableUrl,
  listFaq,
  addFaq,
  removeFaq,
  listAgents,
  setAgents,
  isAgentId,
  getBackupConfig,
  setBackupDaily,
  sendBackup,
  TERMINAL_CHAINS,
  hasTerminalSeed,
  terminalFingerprint,
  createTerminalSeed,
  importTerminalSeed,
  removeTerminalSeed,
  getTerminalConfig,
  setTerminalConfig,
  toggleTerminalChain,
  setTerminalPayout,
  terminalGasReport,
  terminalStats,
  sweepTerminalNow,
  recheckTerminalPayments,
  terminalWithdrawBlockers,
  terminalSafetyReport,
  orderPaymentEvidence,
  recordPaymentOverride,
  terminalWaitingTotals,
  recentTerminalPayments,
  listSuppliers,
  addSupplier,
  removeSupplier,
  testSupplier,
  syncSupplierProducts,
  fulfillFromSupplier,
  listSupplierProducts,
  supplierProductIdsOnPage,
  supplierProductIdsAll,
  bulkSupplierProducts,
  bulkAllSupplierProducts,
  countSupplierProducts,
  countSupplierProductStates,
  getSupplierNewVisible,
  getSupplierRestockAnnounce,
  setSupplierRestockAnnounce,
  approveSupplierProduct,
  rejectSupplierProduct,
  announceBulkDiscount,
  announceRestock,
  setSupplierNewVisible,
  listRecentUsers,
  getUserSummary,
  setUserBanned,
  adjustUserWalletById,
  getUserById,
  getFlashHeadline,
  setFlashHeadline,
  verifyBinanceByTxnId,
  WIZARD_TYPES,
  announcePriceChange,
  learnSupplierDocs,
  normalizeSupplierBase,
  getFollowupConfig,
  setFollowupConfig,
  renderFollowup,
  listReviews,
  reviewStats,
  storeRating,
  ratingBreakdown,
  getReview,
  approveReview,
  rejectReview,
  replyToReview,
  setVerifiedPurchase,
  moderationLog,
  REJECT_REASONS,
  topWatched,
  rederiveInrPrices,
  bulkAdjustPrices,
  findOrderByKey,
  stockHealth,
  customerRisk,
  exportOrdersCsv,
  pricingSummary,
  getTiers,
  setTiers,
  listGifts,
  createGift,
  markGiftDelivered,
  getSpinConfig,
  setSpinConfig,
  getPromoFlags,
  setPromoFlag,
  spinStats,
  REWARD_CAP_BP,
  listTestimonials,
  testimonialStats,
  getTestimonial,
  createTestimonial,
  updateTestimonial,
  setTestimonialStatus,
  toggleTestimonialFlag,
  setTestimonialOrder,
  deleteTestimonial,
  testimonialLog,
  exportTestimonials,
  importTestimonials,
  readLogs,
  clearLogs,
  logCounts,
  type LogChannel,
  autoFetchSupplierDocs,
  diagnoseSupplier,
  logError,
  capTelegramHtml,
  stripTelegramHtml,
  notifyTopupToAdmins,
  listFundedUsers,
  getUserWalletHistory,
  closeBnpl,
  getInrPerUsdt,
  getInrSurchargeBp,
  setInrSurchargeBp,
  setInrPerUsdt,
  repairBrokenAccounts,
  announceCatalogue,
  PROMO_STYLES,
  STYLE_LABELS,
  promoContext,
  renderPromo,
  announcePromo,
  getAutoPromo,
  setAutoPromo,
  getMaintenance,
  setMaintenance,
  getUpiAutoPolicy,
  cleanBinancePayLink,
  setUpiAutoApprove,
  readUpiTopupClaim,
  dropUpiTopupClaim,
  clearUpiUtrPending,
  upiUtrKey,
  getUpiProvider,
  setUpiProvider,
  fetchUpiCredits,
  probeUpiEndpoint,
  pollUpiCredits,
  upiLedgerSummary,
  mapCreditRow,
} from "@gis/core";
import type { SyncResult } from "@gis/core";
import { CLAIM_WINDOW_MIN } from "@gis/core";
import { cb, effectiveHours, encryptSecret, decryptSecret, formatDuration, isCoreError, parseDurationHours } from "@gis/shared";
import { InlineKeyboard, InputFile } from "grammy";
import QRCode from "qrcode";
import type { Ctx } from "./ctx.js";
import { escapeHtml, fmt } from "./ui.js";
import { sbtn } from "./keyboard.js";
import { header, bold } from "./premium.js";
import { setDynamicEmojis } from "./emoji.js";

const ATTEMPT_WINDOW_SEC = 15 * 60;
const MAX_ATTEMPTS = 5;

/**
 * Every duration an admin types is read the same way, so the two screens that
 * ask for one cannot drift apart. A bare number means HOURS — the prompt says
 * so plainly, because the old prompts asked for days and someone typing "6"
 * out of habit would otherwise get a window four times too short.
 */
const DURATION_PROMPT = (lead: string): string =>
  [
    `${lead}.`,
    "",
    "A plain number = <b>hours</b>. You can also write:",
    "<code>36</code> → 36 hours · <code>3d</code> → 3 days · <code>2d 6h</code> → 54 hours · <code>1w</code> → 1 week",
    "",
    "Send <code>0</code> for <b>no limit</b>.",
  ].join("\n");

const sessionKey = (tgId: number | bigint | string): string => `botadmin:${tgId}`;

/** Full admin session. Support agents are NOT admins here — slash commands and alerts key off this. */
export async function isBotAdmin(tgId: number | bigint | undefined): Promise<boolean> {
  if (tgId === undefined) return false;
  if (await isAlwaysAdmin(tgId)) return true;
  const v = await getRedis().get(sessionKey(tgId));
  return v === "1";
}

/** The owner account pinned from Security → 👑 Permanent admin: always logged in, no passcode, never expires. */
export async function isAlwaysAdmin(tgId: number | bigint | undefined): Promise<boolean> {
  if (tgId === undefined) return false;
  const id = await getAlwaysAdminId();
  return id !== null && id === String(tgId);
}

/** Any panel session — full admin or support agent. Panel navigation keys off this. */
export async function hasPanelSession(tgId: number | bigint | undefined): Promise<boolean> {
  if (tgId === undefined) return false;
  if (await isAlwaysAdmin(tgId)) return true;
  const v = await getRedis().get(sessionKey(tgId));
  if (v === "1") return true;
  // An agent session stays valid only while the id is still on the agent list.
  return v === "agent" && (await isAgentId(tgId));
}

function idAllowed(tgId: number): boolean {
  const raw = loadConfig().BOT_ADMIN_IDS;
  if (!raw) return true; // no allowlist configured → passcode alone gates
  return raw.split(",").map((s) => s.trim()).filter(Boolean).includes(String(tgId));
}

/** Allowed to log in: the env allowlist, or a support agent added from the panel. */
async function loginAllowed(tgId: number): Promise<boolean> {
  return idAllowed(tgId) || (await isAlwaysAdmin(tgId)) || (await isAgentId(tgId));
}

/**
 * A support agent is an admin who may only work orders, tickets and
 * replacements — never money, products or settings. Someone on the env
 * allowlist is a full admin even if also listed as an agent.
 */
async function isAgentOnly(tgId: number | undefined): Promise<boolean> {
  if (tgId === undefined) return false;
  if (await isAlwaysAdmin(tgId)) return false;
  const raw = loadConfig().BOT_ADMIN_IDS;
  const envAdmins = (raw ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (envAdmins.includes(String(tgId))) return false;
  return isAgentId(tgId);
}

// No "confirm"/"approve": those mark an unpaid order as PAID and ship stock on
// the operator's word alone. "txn" verifies against Binance, so it stays.
const AGENT_ACTIONS = new Set([
  "home", "logout", "m_orders", "orders", "recent", "ord", "odel", "osearch", "deliver", "dlv", "reject", "cancel", "txn",
  "replace", "repl", "tks", "tk", "tkpic", "tkre", "tkres", "tkcls", "tkrepl", "tkrep", "reps", "rrview", "rrpic", "rrall", "rrok", "rrno",
  "uinfo", "uord", "dm",
]);
const AGENT_AWAITING = new Set(["admin_ticket_reply", "admin_reject_note", "admin_order_search", "admin_manual_key", "admin_txnid", "admin_dm_reply", "admin_passcode", "admin_totp_code"]);

function agentPanelKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .add(sbtn("🧾 Pending orders", cb("adm", "orders"), "primary"), sbtn("🗂 Recent", cb("adm", "recent"), "primary")).row()
    .add(sbtn("🎫 Support Tickets", cb("adm", "tks"), "success"), sbtn("🔄 Replacements", cb("adm", "reps"), "success")).row()
    .add(sbtn("↻ Refresh", cb("adm", "home"), "primary"), sbtn("🚪 Logout", cb("adm", "logout"), "danger")).row();
}

/** /admin — start login or show the panel. */
export async function adminCommand(ctx: Ctx): Promise<void> {
  const tgId = ctx.from?.id;
  if (tgId === undefined) return;
  const cfg = loadConfig();
  if (await isAlwaysAdmin(tgId)) {
    await getRedis().sadd(BOT_ADMIN_MEMBERS_KEY, String(tgId)).catch(() => undefined);
    await sendPanel(ctx, false);
    return;
  }
  if (!(await isAdminPasscodeConfigured(cfg.BOT_ADMIN_PASSCODE))) {
    await ctx.reply("🔒 Admin panel is not enabled. Set BOT_ADMIN_PASSCODE on the server to use it.");
    return;
  }
  if (!(await loginAllowed(tgId))) {
    await ctx.reply("⛔ Your Telegram account is not on the admin allowlist.");
    return;
  }
  if (await hasPanelSession(tgId)) {
    await sendPanel(ctx, false);
    return;
  }
  ctx.session.awaiting = "admin_passcode";
  await ctx.reply("🔑 Enter the admin passcode:");
}

/** Handle the passcode message. Returns true when consumed. */
export async function handleAdminPasscode(ctx: Ctx): Promise<void> {
  const tgId = ctx.from?.id;
  const text = ctx.message?.text ?? "";
  if (tgId === undefined) return;
  const cfg = loadConfig();
  const redis = getRedis();

  // Rate-limit attempts.
  const attemptsKey = `botadmin:try:${tgId}`;
  const attempts = await redis.incr(attemptsKey);
  if (attempts === 1) await redis.expire(attemptsKey, ATTEMPT_WINDOW_SEC);
  if (attempts > MAX_ATTEMPTS) {
    await ctx.reply("⛔ Too many attempts. Try again later.");
    return;
  }

  // Delete the message that contained the passcode (best-effort).
  await ctx.deleteMessage().catch(() => undefined);

  if ((await loginAllowed(tgId)) && (await verifyAdminPasscode(text, cfg.BOT_ADMIN_PASSCODE))) {
    // Second factor, if the operator turned it on. The session is NOT created
    // until the code checks out, so a leaked passcode alone opens nothing.
    if (await adminTotpRequired()) {
      ctx.session.awaiting = "admin_totp_code";
      await redis.del(attemptsKey);
      await ctx.reply("🔐 Passcode accepted. Now send the <b>6-digit code</b> from your authenticator app:", { parse_mode: "HTML" });
      return;
    }
    await grantAdminSession(ctx, tgId);
    return;
  }
  await ctx.reply("❌ Wrong passcode.");
}

/** Create the admin session and announce it. Shared by the 1FA and 2FA paths. */
async function grantAdminSession(ctx: Ctx, tgId: number): Promise<void> {
  const redis = getRedis();
  if (await isAgentOnly(tgId)) {
    // A support-agent session: not in the admin member set (no money alerts,
    // no slash commands), and only as long as the id stays on the agent list.
    await redis.set(sessionKey(tgId), "agent");
    await redis.del(`botadmin:try:${tgId}`);
    await ctx.reply("✅ Support access granted — orders, tickets and replacements. Tap 🚪 Logout when done.");
    await sendPanel(ctx, false);
    return;
  }
  {
    // Notify any admins already logged in that a new sign-in happened.
    const existing = await redis.smembers(BOT_ADMIN_MEMBERS_KEY);
    const who = ctx.from?.username ? `@${ctx.from.username}` : (ctx.from?.first_name ?? String(tgId));
    for (const m of existing) {
      if (m && m !== String(tgId)) {
        await enqueueTelegramMessage(m, `⚠️ <b>New admin login</b>\n${escapeHtml(who)} (id <code>${tgId}</code>) just signed in to the admin panel.`);
      }
    }
    await redis.set(sessionKey(tgId), "1"); // persistent — stays until logout
    await redis.sadd(BOT_ADMIN_MEMBERS_KEY, String(tgId));
    await redis.del(`botadmin:try:${tgId}`);
    await ctx.reply("✅ Admin access granted. You’ll stay logged in until you tap 🚪 Logout.\nYou’ll also get order alerts here.");
    await sendPanel(ctx, false);
  }
}

async function guard(ctx: Ctx): Promise<boolean> {
  if (await hasPanelSession(ctx.from?.id)) return true;
  await ctx.answerCallbackQuery({ text: "Session expired — send /admin", show_alert: true }).catch(() => undefined);
  return false;
}

function panelKeyboard(): InlineKeyboard {
  return new InlineKeyboard()
    .add(sbtn("🛍 Products", cb("adm", "m_prod"), "primary"), sbtn("👥 Users", cb("adm", "m_users"), "primary")).row()
    .add(sbtn("🧾 Orders", cb("adm", "m_orders"), "primary"), sbtn("📊 Stats", cb("adm", "m_stats"), "primary")).row()
    .add(sbtn("💰 Money", cb("adm", "m_money"), "success"), sbtn("💳 Payments & APIs", cb("adm", "m_pay"), "primary")).row()
    .add(sbtn("📣 Marketing", cb("adm", "m_mkt"), "primary"), sbtn("🎨 Content & Style", cb("adm", "m_content"), "primary")).row()
    .add(sbtn("🧰 Tools", cb("adm", "m_tools"), "primary"), sbtn("🔐 Security", cb("adm", "m_sec"), "primary")).row()
    .add(sbtn("🗂 Categories & Shop layout", cb("adm", "shoplayout"), "success")).row()
    .add(sbtn("↻ Refresh", cb("adm", "home"), "success")).row();
}

function submenu(title: string, subtitle: string, rows: Array<Array<[string, string, "primary" | "success" | "danger"]>>): { text: string; kb: InlineKeyboard } {
  const kb = new InlineKeyboard();
  for (const r of rows) { for (const [label, data, style] of r) kb.add(sbtn(label, data, style)); kb.row(); }
  kb.text("◀️ Back", cb("adm", "home"));
  return { text: `${title}\n<i>${subtitle}</i>`, kb };
}

async function showSubmenu(ctx: Ctx, route: string): Promise<boolean> {
  const M: Record<string, { title: string; subtitle: string; rows: Array<Array<[string, string, "primary" | "success" | "danger"]>> }> = {
    m_prod: { title: "🛍 <b>Products Management</b>", subtitle: "Add and manage your catalog", rows: [
      [["➕ Add Product", cb("adm", "addp"), "success"]],
      [["📦 All Products", cb("adm", "prods"), "primary"]],
      [["🏠 Shop layout (categories on top)", cb("adm", "shoplayout"), "success"]],
      [["🗂 Categories & grouping", cb("adm", "cats"), "success"]],
      [["🔔 Waiting Lists", cb("adm", "wait"), "success"]],
      [["🧰 Repair account stock", cb("adm", "fixacc"), "primary"]],
    ] },
    m_orders: { title: "🧾 <b>Orders</b>", subtitle: "Review and fulfil orders", rows: [
      [["🧾 Pending", cb("adm", "orders"), "primary"], ["🗂 Recent", cb("adm", "recent"), "primary"]],
      [["🔄 Replacement Requests", cb("adm", "reps"), "success"]],
      [["🎫 Support Tickets", cb("adm", "tks"), "success"]],
    ] },
    m_stats: { title: "📊 <b>Stats</b>", subtitle: "Your store at a glance", rows: [
      [["📊 Dashboard", cb("adm", "stats"), "primary"], ["📈 Sales", cb("adm", "sales"), "primary"]],
    ] },
    m_pay: { title: "💳 <b>Payments & APIs</b>", subtitle: "Payment providers & suppliers", rows: [
      [["🏦 BharatPe verification", cb("adm", "bharatpe"), "primary"]],
      [["⚡ UPI auto-delivery", cb("adm", "upiauto"), "success"]],
      [["🔗 Set Binance API", cb("adm", "binapi"), "primary"], ["🧪 Test Binance", cb("adm", "bintest"), "primary"]],
      [["🔐 Private crypto terminal (own seed)", cb("adm", "tm"), "success"]],
      [["🌐 NOWPayments terminal (processor)", cb("adm", "crypto"), "primary"]],
      [["🎛 Payment methods on/off · UPI limit", cb("adm", "rails"), "primary"]],
      [["🏭 Vendor APIs (Suppliers)", cb("adm", "sups"), "primary"]],
      [["🔑 Developer API Keys", cb("adm", "apikeys"), "primary"]],
      [["📊 Reseller statements", cb("adm", "rstmt"), "success"]],
      [["💱 INR ⇄ USD Rate", cb("adm", "fxrate"), "primary"]],
      [["🇮🇳 INR Surcharge", cb("adm", "fxsur"), "primary"]],
    ] },
    m_mkt: { title: "📣 <b>Marketing</b>", subtitle: "Reach & reward customers", rows: [
      [["📢 Broadcast", cb("adm", "bc"), "primary"], ["📣 Groups", cb("adm", "groups"), "primary"]],
      [["🎁 Referral %", cb("adm", "refrates"), "primary"], ["🏆 Referral milestones", cb("adm", "refmile"), "success"]],
      [["🕒 BNPL Limit", cb("adm", "bnpl"), "primary"]],
      [["🔥 Flash Sale Headline", cb("adm", "flashhead"), "primary"]],
      [["🎉 Special Sale (campaign)", cb("adm", "ssale"), "success"]],
      [["🗂 Share Full Stock List", cb("adm", "cataloglist"), "success"]],
      [["📣 Promo Templates", cb("adm", "promot"), "success"], ["🤖 Auto-Promo", cb("adm", "autop"), "primary"]],
      [["🎯 Campaign posts (1-tap)", cb("adm", "camp"), "success"]],
      [["🔁 Renewal reminders", cb("adm", "renew"), "success"], ["🎁 Combo deal", cb("adm", "combo"), "success"]],
    ] },
    m_content: { title: "🎨 <b>Content & Style</b>", subtitle: "Customise how the bot looks & reads", rows: [
      [["🎨 Custom Emoji", cb("adm", "emoji"), "primary"], ["🔤 Button Labels", cb("adm", "btns"), "primary"]],
      [["🎆 Screen effects (confetti on /start)", cb("adm", "fxv"), "success"]],
      [["📋 Delivery Note", cb("adm", "delnote"), "primary"]],
      [["📋 How to use (all products)", cb("adm", "defhow"), "primary"], ["📜 Terms (all products)", cb("adm", "defterms"), "primary"]],
      [["📢 Channels & groups", cb("adm", "chans"), "success"], ["🌐 Website link", cb("adm", "site"), "primary"]],
      [["🛒 Web shop (website)", cb("adm", "wshop"), "success"]],
      [["😴 Sold-out products", cb("adm", "hidesold"), "primary"]],
      [["🌐 Auto-Translate", cb("adm", "trcfg"), "primary"]],
      [["💬 After-sale message", cb("adm", "fup"), "success"]],
      [["⭐ Customer Reviews", cb("adm", "revs"), "primary"]],
      [["💬 Testimonials", cb("adm", "tst"), "primary"]],
      [["❓ FAQ / Quick answers", cb("adm", "faq"), "success"]],
      [["📱 Mini App (web shop)", cb("adm", "miniapp"), "success"]],
    ] },
    m_money: { title: "💰 <b>Money</b>", subtitle: "Profit, costs and where the cash is", rows: [
      [["💰 Profit & Margin", cb("adm", "fin"), "success"], ["📒 Reconciliation", cb("adm", "recon"), "primary"]],
      [["⚠️ Thin margins", cb("adm", "thin"), "danger"], ["🎯 Margin floor", cb("adm", "marginfl"), "primary"]],
      [["📉 Delivery quality", cb("adm", "qual"), "primary"]],
      [["🛒 Checkout recovery", cb("adm", "recov"), "primary"]],
    ] },
    m_tools: { title: "🧰 <b>Tools</b>", subtitle: "Pricing, tracing and health checks", rows: [
      [["🔄 Re-derive INR prices", cb("adm", "tlprice"), "success"], ["📈 Bulk ±%", cb("adm", "tladj"), "primary"]],
      [["🔍 Find order by key", cb("adm", "tlkey"), "primary"]],
      [["📊 Stock health", cb("adm", "tlstock"), "primary"], ["🛡 Customer risk", cb("adm", "tlrisk"), "primary"]],
      [["🧮 Wallet check", cb("adm", "wchk"), "primary"]],
      [["📄 Export orders (CSV)", cb("adm", "tlcsv"), "primary"]],
      [["💾 Backup (JSON)", cb("adm", "backup"), "success"]],
    ] },
    m_sec: { title: "🔐 <b>Security</b>", subtitle: "Access & sign-out", rows: [
      [["🔑 Bot Passcode", cb("adm", "chpass"), "primary"], ["🔐 Web Login", cb("adm", "webpass"), "primary"]],
      [["🔒 Two-factor (2FA)", cb("adm", "twofa"), "success"]],
      [["🩺 Logs & Errors", cb("adm", "logs"), "primary"]],
      [["🛡 Order limits", cb("adm", "risk"), "primary"], ["👥 Support agents", cb("adm", "agents"), "primary"]],
      [["👑 Permanent admin", cb("adm", "alwaysadm"), "success"]],
      [["🛠 Maintenance Mode", cb("adm", "maint"), "danger"]],
      [["🚪 Logout", cb("adm", "logout"), "danger"], ["🚪 Logout All", cb("adm", "logoutall"), "danger"]],
    ] },
  };
  const m = M[route];
  if (!m) return false;
  const { text, kb } = submenu(m.title, m.subtitle, m.rows);
  await show(ctx, text, kb, true);
  return true;
}

/**
 * Queue a one-line result banner for the NEXT view instead of sending a chat
 * message. Nine product deletions used to leave nine "Product deleted." bubbles
 * stacked above the list; now the list itself reports what happened.
 */
function flash(ctx: Ctx, text: string): void {
  ctx.session.admFlash = text;
}

async function show(ctx: Ctx, text: string, kb: InlineKeyboard, edit: boolean): Promise<void> {
  // Consume any queued banner and render it inline with the view.
  const banner = ctx.session.admFlash;
  ctx.session.admFlash = undefined;
  if (banner) {
    text = `${banner}\n\n${text}`;
    // A banner means something was just CHANGED — a price set, a product paused,
    // stock added. Editing the page away at that point erases the screen the
    // operator acted on, so there is nothing left in the chat showing what was
    // done or what it was done to. A change gets its own message; plain
    // navigation still edits in place so the panel does not spam the chat.
    edit = false;
  }
  // Telegram hard-caps a message at 4096 chars; over that the send fails and the
  // admin sees nothing at all, which reads as a dead button. Cut on a tag
  // boundary: a cut through "<b>…" made the whole screen unparseable.
  if (text.length > 4096) text = `${capTelegramHtml(text, 4040)}\n\n<i>truncated</i>`;
  const opts = { parse_mode: "HTML" as const, reply_markup: kb };
  const descOf = (err: unknown): string => String((err as { description?: string })?.description ?? err);
  if (edit && ctx.callbackQuery?.message) {
    try { await ctx.editMessageText(text, opts); return; } catch (err) {
      // "message is not modified" just means the view is already current —
      // re-sending it would spam a duplicate panel.
      if (descOf(err).includes("not modified")) return;
    }
  }
  try {
    await ctx.reply(text, opts);
  } catch (err) {
    // A product name/description with formatting Telegram refuses (a premium
    // emoji this bot can't use, a stray "<" or "&", a broken tag) made EVERY
    // screen of that product fail with "Something went wrong" — the product
    // could not be opened, let alone edited. Show it anyway: first without
    // premium emoji, then as plain text.
    if (!/parse|entit|emoji|DOCUMENT_INVALID|tag|unsupported|unclosed|can't find end/i.test(descOf(err))) throw err;
    const noPremium = text.replace(/<tg-emoji[^>]*>([\s\S]*?)<\/tg-emoji>/gi, "$1");
    try { await ctx.reply(noPremium, opts); return; } catch { /* plain text next */ }
    await ctx.reply(`${stripTelegramHtml(text).slice(0, 4000)}\n\n⚠️ This item's name or text has formatting Telegram refused — open ✏️ Name / ✏️ Description and save it again to fix it.`, { reply_markup: kb });
  }
}

async function sendPanel(ctx: Ctx, edit: boolean): Promise<void> {
  if (await isAgentOnly(ctx.from?.id)) {
    await show(ctx, [header(`🎧 ${bold(`${loadConfig().STORE_NAME} · Support`)}`), "Orders, tickets and replacements. Money and settings are for the owner."].join("\n"), agentPanelKeyboard(), edit);
    return;
  }
  const s = await getAdminStats().catch(() => null);
  const lines = [
    header(`🛠 ${bold(`${loadConfig().STORE_NAME} · Admin`)}`),
    "Your control center — everything in one place.",
  ];
  if (s) {
    lines.push(
      "",
      `🧾 Pending: <b>${s.pendingPayments}</b>   ·   📦 Active: <b>${s.activeProducts}</b>`,
      `🧾 Orders today: <b>${s.ordersToday}</b>   ·   ${s.lowStockVariants > 0 ? `⚠️ Low stock: <b>${s.lowStockVariants}</b>` : "✅ Stock healthy"}`,
    );
  }
  await show(ctx, lines.join("\n"), panelKeyboard(), edit);
}

async function statsView(ctx: Ctx): Promise<void> {
  const s = await getAdminStats();
  const text = [
    "📊 <b>Dashboard</b>",
    "",
    `👥 Users: <b>${s.users}</b>`,
    `📦 Active products: <b>${s.activeProducts}</b>`,
    `🧾 Orders today: <b>${s.ordersToday}</b>`,
    `💰 Paid today: <b>${s.paidToday}</b>`,
    `⏳ Pending payments: <b>${s.pendingPayments}</b>`,
    `📉 Low-stock variants: <b>${s.lowStockVariants}</b>`,
  ].join("\n");
  await show(ctx, text, new InlineKeyboard().text("↻ Refresh", cb("adm", "stats")).text("◀️ Back", cb("adm", "home")), true);
}

const ORDER_STATUS_ICON: Record<string, string> = {
  COMPLETED: "✅", PAID: "💳", PENDING_FULFILLMENT: "🕐", AWAITING_STOCK: "📦", PENDING_PAYMENT: "⌛",
  CANCELLED: "🚫", EXPIRED: "⌛", REFUNDED: "↩️", PARTIALLY_REFUNDED: "↩️", MANUAL_REVIEW: "🔍",
};

/** "Netflix +1" — first product, clipped, with a count of the rest. */
function orderItemLabel(o: { firstItem: string; itemCount: number }, max = 24): string {
  const n = o.firstItem.trim() || "Order";
  const clipped = n.length > max ? `${n.slice(0, max - 1).trimEnd()}…` : n;
  return `${clipped}${o.itemCount > 1 ? ` +${o.itemCount - 1}` : ""}`;
}

/** Leading icon of the paid-via label: 💰 wallet, 🕒 pay later, 💳 gateway. */
function viaIcon(paidVia: string): string {
  return paidVia.split(" ")[0] ?? "";
}

function orderRowsKb(orders: Awaited<ReturnType<typeof listPendingPaymentOrders>>): InlineKeyboard {
  const kb = new InlineKeyboard();
  // Product first, then the order's VALUE (subtotal − discount). totalMinor is
  // only what is left to pay through a gateway, so every wallet order showed 0.00.
  for (const o of orders) {
    kb.text(
      `${ORDER_STATUS_ICON[o.status] ?? "•"} ${orderItemLabel(o)} · ${viaIcon(o.paidVia)} ${fmt(o.valueMinor, o.currency)} · ${o.orderNumber}`,
      cb("adm", "ord", o.id),
    ).row();
  }
  // These lists hold 10 rows; anything older needs a search box.
  kb.add(sbtn("🔎 Find an order", cb("adm", "osearch"), "primary")).row();
  kb.text("◀️ Back", cb("adm", "home"));
  return kb;
}

async function ordersView(ctx: Ctx, pending: boolean): Promise<void> {
  const orders = pending ? await listPendingPaymentOrders(10) : await listRecentOrders(10);
  const title = pending ? "⏳ <b>Pending payments</b>" : "🗂 <b>Recent orders</b>";
  const body = orders.length === 0
    ? `${title}\n\nNothing here.`
    : [title, "", "<i>📦 product · amount · order no.  —  💰 wallet · 🕒 pay later · 💳 gateway</i>"].join("\n");
  const kb = orderRowsKb(orders);
  await show(ctx, body, kb, true);
}

/** Results of an order search — same rows as the lists, so they open the order. */
async function orderSearchResults(ctx: Ctx, query: string): Promise<void> {
  const hits = await searchOrders(query, 12);
  const kb = new InlineKeyboard();
  for (const h of hits) {
    kb.text(`${ORDER_STATUS_ICON[h.status] ?? "•"} ${orderItemLabel(h, 20)} · ${viaIcon(h.paidVia)} ${fmt(h.valueMinor, h.currency)} · ${h.orderNumber}`, cb("adm", "ord", h.id)).row();
  }
  kb.text("🔎 Search again", cb("adm", "osearch")).row();
  kb.text("◀️ Back", cb("adm", "orders"));
  const lines = hits.length === 0
    ? [`🔎 <b>No order matches</b> “${escapeHtml(query)}”`, "", "Try the order number, the customer's @username or Telegram ID, or a product name."]
    : [`🔎 <b>${hits.length} order(s)</b> for “${escapeHtml(query)}”`, "", ...hits.map((h) => `📦 <b>${escapeHtml(orderItemLabel(h, 32))}</b> — ${fmt(h.valueMinor, h.currency)} ${h.paidVia}\n   🧾 <code>${escapeHtml(h.orderNumber)}</code> · ${h.status} · 👤 ${escapeHtml(h.userLabel)}`)];
  await show(ctx, lines.join("\n"), kb, true);
}

/**
 * Ask before putting a value a customer still holds back on the shelf.
 *
 * These used to be counted into "skipped (duplicate)", so re-pasting a key you
 * had delivered looked like the bot had simply ignored you. The admin now sees
 * WHOSE it is and decides. The lines themselves are secrets, so they are
 * encrypted with the master key before they touch the Redis-backed session.
 */
export async function askReAddBlocked(ctx: Ctx, variantId: string, blocked: BlockedStockLine[], unit: string): Promise<void> {
  const masterKey = loadConfig().ENCRYPTION_MASTER_KEY;
  ctx.session.pendingStock = {
    variantId,
    enc: encryptSecret(JSON.stringify(blocked.map((b) => b.value)), masterKey),
    count: blocked.length,
  };
  const lines = [
    `⚠️ <b>${blocked.length} ${unit}(s) are already with a customer</b>`,
    "",
    "Do you want to add them anyway?",
    "",
    ...blocked.slice(0, 8).map((b) => {
      const when = b.deliveredAt ? ` · ${b.deliveredAt.toISOString().slice(0, 10)}` : "";
      return `• …${escapeHtml(b.tail)} → ${escapeHtml(b.buyer ?? "a customer")}${b.orderNumber ? ` · ${escapeHtml(b.orderNumber)}` : ""}${when}`;
    }),
    ...(blocked.length > 8 ? [`…and ${blocked.length - 8} more`] : []),
    "",
    `<i>If you allow this, the ${unit}(s) go back on sale and can be delivered to someone else — the first customer keeps their copy in 📦 My Orders, so two people would hold the same one.</i>`,
    ...(unit === "account" ? ["<i>For accounts the stored password is also replaced with the one you just pasted.</i>"] : []),
  ];
  const kb = new InlineKeyboard()
    .add(sbtn(`✅ Allow — add ${blocked.length} anyway`, cb("adm", "stockyes"), "danger")).row()
    .add(sbtn("❌ Reject — leave them out", cb("adm", "stockno"), "primary"));
  await ctx.reply(lines.join("\n"), { parse_mode: "HTML", reply_markup: kb });
}

/** Everything delivered on an order, in the clear — for support, and audit-logged. */
async function orderDeliveriesView(ctx: Ctx, orderId: string): Promise<void> {
  const r = await adminRevealOrder(orderId, String(ctx.from?.id ?? "bot-admin"));
  const kb = new InlineKeyboard().text("◀️ Back to order", cb("adm", "ord", orderId)).row().text("🏠 Panel", cb("adm", "home"));
  if (!r) { await show(ctx, "Order not found.", kb, true); return; }
  if (r.items.length === 0) {
    await show(ctx, `🧾 <b>${escapeHtml(r.orderNumber)}</b> — nothing has been delivered on this order yet.`, kb, true);
    return;
  }
  const lines = [`🔓 <b>Delivered on ${escapeHtml(r.orderNumber)}</b>`, `👤 ${escapeHtml(r.userLabel)}`, ""];
  r.items.forEach((it, i) => {
    const vn = it.variantName.trim().toLowerCase() === "standard" ? "" : ` · ${escapeHtml(it.variantName)}`;
    lines.push(`<b>${i + 1}.</b> 📦 ${escapeHtml(it.productName)}${vn}${it.replaced ? "  ♻️ <i>replaced</i>" : ""}`);
    const p = it.payload;
    if (p.key) {
      const rows = p.key.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
      for (const row of rows) {
        const c = splitCredential(row);
        if (c) {
          lines.push(`   👤 <code>${escapeHtml(c.id)}</code>`);
          lines.push(`   🔐 <code>${escapeHtml(c.pw)}</code>`);
          if (c.twofa) lines.push(`   🔢 <code>${escapeHtml(c.twofa)}</code>`);
        } else if (isDeliveredLink(row)) {
          lines.push(`   🔗 <code>${escapeHtml(row)}</code>`);
        } else {
          lines.push(`   🔑 <code>${escapeHtml(row)}</code>`);
        }
      }
    }
    if (p.username) lines.push(`   👤 <code>${escapeHtml(p.username)}</code>`);
    if (p.password) lines.push(`   🔐 <code>${escapeHtml(p.password)}</code>`);
    if (p.twofa) lines.push(`   🔢 <code>${escapeHtml(p.twofa)}</code>`);
    if (p.text) lines.push(`   📄 ${escapeHtml(p.text)}`);
    if (it.fulfilledAt) lines.push(`   🕐 ${it.fulfilledAt.toISOString().slice(0, 16).replace("T", " ")}`);
    lines.push("");
  });
  lines.push("<i>This is exactly what the customer received. Every reveal is recorded in the audit log.</i>");
  // A big order can exceed Telegram's 4096 — send the overflow as its own message.
  const text = lines.join("\n");
  if (text.length <= 3900) { await show(ctx, text, kb, true); return; }
  await show(ctx, `${text.slice(0, 3900)}\n…`, kb, true);
  // Everything past the SECOND chunk used to be thrown away, and a failed send
  // was swallowed — so on a large order support was quietly shown only part of
  // what the customer received, with nothing saying so.
  for (let at = 3900; at < text.length; at += 3900) {
    const ok = await ctx.reply(text.slice(at, at + 3900), { parse_mode: "HTML" }).then(() => true).catch(() => false);
    if (!ok) { await ctx.reply("⚠️ The rest of this order's delivered items could not be shown. Open the order again."); return; }
  }
}

async function orderView(ctx: Ctx, orderId: string): Promise<void> {
  const o = await getAdminOrder(orderId);
  if (!o) { await show(ctx, "Order not found.", new InlineKeyboard().text("◀️ Back", cb("adm", "orders")), true); return; }
  // Value = subtotal − discount. totalMinor is only the gateway part, which is
  // 0 for a wallet or pay-later order — the panel used to show "Total: 0.00".
  const payLines: string[] = [];
  if (o.walletUsedMinor > 0) payLines.push(`💰 From wallet: <b>${fmt(o.walletUsedMinor, o.currency)}</b>`);
  if (o.bnplMinor > 0) payLines.push(`🕒 Pay later (BNPL): <b>${fmt(o.bnplMinor, o.currency)}</b>`);
  if (o.totalMinor > 0) payLines.push(`💳 Via gateway: <b>${fmt(o.totalMinor, o.currency)}</b>${o.binanceAmount ? ` (= ${o.binanceAmount} USDT)` : ""}`);
  const lines = [
    // One line per PRODUCT: keys/accounts are stored one row per unit.
    ...groupOrderLines(o.items.map((i) => ({ productNameSnap: i.name, variantNameSnap: i.variant, quantity: i.qty })))
      .map((g) => `📦 <b>${escapeHtml(g.productNameSnap)}</b>${g.variantNameSnap.trim().toLowerCase() === "standard" ? "" : ` · ${escapeHtml(g.variantNameSnap)}`} ×${g.quantity}`),
    "",
    `🧾 Order: <code>${escapeHtml(o.orderNumber)}</code> — ${ORDER_STATUS_ICON[o.status] ?? ""} ${o.status}`,
    `👤 Buyer: ${escapeHtml(o.userLabel)}`,
    `💵 Order value: <b>${fmt(o.valueMinor, o.currency)}</b> · ${o.paidVia}`,
    ...payLines,
  ];
  const kb = new InlineKeyboard();
  // Support's first question is always "what did they actually get?" — one tap.
  if (o.items.some((i) => i.fulfilled)) {
    kb.add(sbtn("🔓 Show delivered items", cb("adm", "odel", o.id), "primary")).row();
  }
  if (o.status === "PENDING_PAYMENT") {
    kb.text("✅ Confirm payment", cb("adm", "confirm", o.id)).row();
    kb.text("🛡 What has actually arrived?", cb("adm", "payev", o.id)).row();
    kb.text("🔎 Verify by Order ID", cb("adm", "txn", o.id)).row();
    kb.text("✖️ Cancel order", cb("adm", "cancel", o.id)).row();
  }
  if (["PAID", "COMPLETED", "PENDING_FULFILLMENT", "AWAITING_STOCK", "PARTIALLY_REFUNDED"].includes(o.status)) {
    if (o.items.some((i) => i.type === "LICENSE_KEY" || i.type === "DIGITAL_ACCOUNT")) {
      kb.text("🔄 Replace an item", cb("adm", "replace", o.id)).row();
    }
    kb.add(sbtn("↩️ Refund to wallet", cb("adm", "refund", o.id), "danger")).row();
  }
  kb.text("◀️ Back", cb("adm", "orders"));
  await show(ctx, lines.join("\n"), kb, true);
}

async function productsView(ctx: Ctx, page = 1): Promise<void> {
  const search = ctx.session.prodSearch;
  const result = await listProductsPage(page, 20, search);
  const kb = new InlineKeyboard();
  kb.add(sbtn(search ? `🔎 “${search}” — clear` : "🔎 Search products", cb("adm", search ? "prodsclr" : "prodsrch"), "primary")).row();
  for (const p of result.items) {
    const tag = p.status === "ACTIVE" ? "🟢" : "🙈";
    const sale = p.onSalePct ? " 🔥" : "";
    // Telegram truncates a long button label without saying so, and a synced
    // vendor name easily runs past it — cut it here so the 🔥 stays visible.
    kb.text(`${tag} ${p.iconEmoji ? `${p.iconEmoji} ` : ""}${p.name.slice(0, 40)}${sale}`, cb("adm", "prod", p.id)).row();
  }
  if (result.pages > 1) {
    const nav: Array<ReturnType<typeof sbtn>> = [];
    if (result.page > 1) nav.push(sbtn("◀️ Prev", cb("adm", "prods", String(result.page - 1)), "primary"));
    if (result.page < result.pages) nav.push(sbtn("Next ▶️", cb("adm", "prods", String(result.page + 1)), "primary"));
    if (nav.length) kb.add(...nav).row();
  }
  kb.text("◀️ Back", cb("adm", "home"));
  await show(ctx, result.total ? `📦 <b>Products</b>${search ? ` matching “${escapeHtml(search)}”` : ""} — ${result.total} total (page ${result.page}/${result.pages})\n🟢 shown · 🙈 hidden` : (search ? "No products match that search." : "No products yet."), kb, true);
}

async function productView(ctx: Ctx, productId: string): Promise<void> {
  const autoPromo = await getAutoPromo().catch(() => ({ productIds: [] as string[], enabled: false, everyHours: 12, lastRunAt: null }));
  const p = await getProductBriefById(productId);
  if (!p) { await productsView(ctx); return; }
  const kb = new InlineKeyboard();
  if (p.status === "ACTIVE") kb.add(sbtn("👁 Shown — tap to Hide", cb("adm", "ppause", p.id), "primary"));
  else kb.add(sbtn("🙈 Hidden — tap to Show", cb("adm", "pactive", p.id), "success"));
  kb.text("📣 Announce", cb("adm", "announce", p.id)).text("📣 Promo styles", cb("adm", "promotp", p.id)).row();
  kb.add(sbtn(`🤖 Auto-announce: ${autoPromo.productIds.includes(p.id) ? "✅ ON" : "🚫 OFF"}`, cb("adm", "pauto", p.id), autoPromo.productIds.includes(p.id) ? "success" : "primary")).row();
  if (p.onSalePct) kb.text("🔥 End sale", cb("adm", "saleoff", p.id));
  else kb.text("🔥 Start flash sale", cb("adm", "sale", p.id));
  kb.row().text("📦 Bulk discounts", cb("adm", "pbulk", p.id)).text("🔥 Announce bulk deal", cb("adm", "pbulkann", p.id));
  kb.row().text("📣 Announce restock (+qty)", cb("adm", "prestock", p.id));
  kb.row().text("✏️ Name", cb("adm", "pname", p.id)).text("✏️ Description", cb("adm", "pdesc", p.id)).row();
  kb.text("📋 How to use", cb("adm", "phow", p.id)).text("📜 Terms & Conditions", cb("adm", "pterms", p.id)).row();
  kb.text("🌐 Website buy link", cb("adm", "psite", p.id)).text("😀 Premium emoji", cb("adm", "picon", p.id)).row();
  kb.text(p.customerInputLabel ? `📧 Asks customer: ${p.customerInputLabel.slice(0, 24)}` : "📧 Ask customer for email/ID…", cb("adm", "pinput", p.id)).row();
  kb.text("📄 Delivery instructions", cb("adm", "pguide", p.id)).row();
  kb.text("🖼 Set image", cb("adm", "pimg", p.id)).text("🔑 Add stock keys", cb("adm", "keys", p.id)).row();
  kb.text("🌐 Website images", cb("adm", "pwimg", p.id)).row();
  if (p.supplierId) kb.text("🤖 Delivery: Auto via supplier", cb("adm", "prod", p.id)).row();
  else kb.text(`⚙️ Delivery: ${p.fulfillmentMode === "MANUAL" ? "MANUAL → make AUTOMATIC" : "AUTOMATIC → make MANUAL"}`, cb("adm", "pmode", p.id)).row();
  if (p.type === "DIGITAL_ACCOUNT") kb.text(`🔐 Password change: ${p.allowPwChange ? "✅ Allowed → disallow" : "🚫 Not allowed → allow"}`, cb("adm", "ppw", p.id)).row();
  const warWindow = effectiveHours(p.warrantyHours, p.warrantyDays);
  kb.add(sbtn(`🛡 Warranty: ${p.warranty ? `✅ ON (${formatDuration(warWindow)}) → turn OFF` : "🚫 OFF → turn ON"}`, cb("adm", "pwar", p.id), p.warranty ? "success" : "danger")).row();
  if (p.warranty) kb.text(`⏱ Warranty window: ${formatDuration(warWindow)}`, cb("adm", "pwardays", p.id)).row();
  kb.text("⏳ Validity of what is delivered", cb("adm", "pvalid", p.id)).row();
  kb.text("📣 Post to groups", cb("adm", "gpost", p.id)).row();
  kb.text("💵 Edit price", cb("adm", "pprice", p.id)).text("💲 Custom pricing", cb("adm", "cprice", p.id)).row();
  kb.text("💰 My cost (for margin)", cb("adm", "pcost", p.id)).row();
  kb.text(`📌 Pin / position${p.pinRank ? ` (#${p.pinRank})` : ""}`, cb("adm", "cpin", p.id)).row();
  kb.add(sbtn(`♾ Same link for everyone: ${p.reusable ? "✅ ON" : "🚫 OFF"}`, cb("adm", "preuse", p.id), p.reusable ? "success" : "primary")).row();
  if (p.reusable) kb.text(`🔢 Quantity: ${p.reusableStock ?? "∞ unlimited"}`, cb("adm", "preuseqty", p.id)).row();
  else if (p.fulfillmentMode === "MANUAL" || p.supplierId) kb.text(`🔢 ${p.supplierId ? "Set quantity (announces +stock)" : "Quantity"}: ${p.manualStock ?? (p.supplierId ? "vendor's stock" : "∞ unlimited")}`, cb("adm", "pmanqty", p.id)).row();
  kb.text("🎨 Button name & colour", cb("adm", "pbtn", p.id)).row();
  kb.text("🗑 Delete product", cb("adm", "pdel", p.id)).row();
  kb.text("◀️ Back", cb("adm", "prods"));
  const deliv = p.supplierId ? "🤖 Auto (supplier)" : p.fulfillmentMode === "AUTOMATIC" ? "⚡ Auto (instant)" : "🕐 Manual";
  const war = p.warranty ? ` · 🛡 Warranty${p.warrantyDays ? ` ${p.warrantyDays}d` : " (no limit)"}` : " · 🏷 As-is (no warranty)";
  const text = `📦 <b>${p.iconEmoji ? `${p.iconEmoji} ` : ""}${p.nameHtml ?? escapeHtml(p.name)}</b>\n${p.status === "ACTIVE" ? "👁 <b>Visible</b>" : "🙈 <b>Hidden</b>"} · ${p.status} · ${deliv}${p.onSalePct ? ` · 🔥 ${Math.round(p.onSalePct / 100)}% off` : ""}${war}`;
  await show(ctx, text, kb, true);
}

async function variantsForKeys(ctx: Ctx, productId: string): Promise<void> {
  const vs = await listVariantsBrief(productId);
  const kb = new InlineKeyboard();
  for (const v of vs) kb.text(`${v.name} (${v.sku})`, cb("adm", "kv", v.id)).row();
  kb.text("◀️ Back", cb("adm", "prod", productId));
  await show(ctx, vs.length ? "🔑 Pick a variant to add keys to:" : "No variants on this product.", kb, true);
}

const cancelKb = (): InlineKeyboard => new InlineKeyboard().text("✖️ Cancel", cb("adm", "home"));

async function askStep(ctx: Ctx, text: string): Promise<void> {
  await ctx.reply(text, { parse_mode: "HTML", reply_markup: cancelKb() });
}

/**
 * A price an admin typed. The minus sign is stripped along with everything else
 * that is not a digit or a dot, so the `n < 0` arm never fires — the real danger
 * is the other end: a fat-fingered "99999999999999" becomes a minor-unit value
 * past Number.MAX_SAFE_INTEGER, which is silently wrong before Prisma even sees
 * it. Anything above a crore is a typo, so it is refused and re-prompted.
 */
const MAX_PRICE_MAJOR = 10_000_000;

function rupeesToMinor(raw: string): number | null {
  const n = Number.parseFloat(raw.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > MAX_PRICE_MAJOR) return null;
  return Math.round(n * 100);
}

/**
 * One page of a category list, optionally filtered by name. Every category
 * screen used to show a fixed slice (15 / 40 / all) with no Next and no
 * search — past that, categories simply could not be reached, and a long
 * list could exceed Telegram's 100-button cap and lose the whole keyboard.
 */
function pageCats<T extends { name: string }>(all: T[], page: number, search: string | undefined, size: number): { items: T[]; page: number; pages: number; total: number } {
  const q = (search ?? "").trim().toLowerCase();
  const list = q ? all.filter((c) => c.name.toLowerCase().includes(q)) : all;
  const pages = Math.max(1, Math.ceil(list.length / size));
  const pg = Math.min(Math.max(1, page), pages);
  return { items: list.slice((pg - 1) * size, pg * size), page: pg, pages, total: list.length };
}

/** ◀️ n/N ▶️ plus 🔎 search / clear, for a category list. */
function catPagerRow(kb: InlineKeyboard, r: { page: number; pages: number }, pageAction: string, search: string | undefined, forView: "cats" | "shop"): void {
  if (r.pages > 1) {
    if (r.page > 1) kb.text("◀️ Prev", cb("adm", pageAction, String(r.page - 1)));
    kb.text(`${r.page}/${r.pages}`, cb("mnu", "noop"));
    if (r.page < r.pages) kb.text("Next ▶️", cb("adm", pageAction, String(r.page + 1)));
    kb.row();
  }
  kb.text(search ? `🔎 “${search.slice(0, 14)}” — clear` : "🔎 Search categories", cb("adm", search ? "catlsclr" : "catls", forView)).row();
}

async function categoryPickKb(page = 1): Promise<InlineKeyboard> {
  const all = await listCategoriesBrief();
  const r = pageCats(all, page, undefined, 20);
  const kb = new InlineKeyboard();
  for (const c of r.items) kb.text(`${c.emoji ? `${c.emoji} ` : ""}${c.name}`, cb("adm", "pcat", c.id)).row();
  if (r.pages > 1) {
    if (r.page > 1) kb.text("◀️ Prev", cb("adm", "pcatpg", String(r.page - 1)));
    kb.text(`${r.page}/${r.pages}`, cb("mnu", "noop"));
    if (r.page < r.pages) kb.text("Next ▶️", cb("adm", "pcatpg", String(r.page + 1)));
    kb.row();
  }
  kb.text("➕ New category", cb("adm", "pnewcat")).row();
  kb.text("⏭ Skip (no category)", cb("adm", "pskip")).row();
  kb.text("✖️ Cancel", cb("adm", "home"));
  return kb;
}

async function wizardTypeStep(ctx: Ctx): Promise<void> {
  const kb = new InlineKeyboard()
    .text("🔑 License Key", cb("adm", "ptype", "key")).row()
    .text("👤 Account", cb("adm", "ptype", "acct")).row()
    .text("📦 Manual service", cb("adm", "ptype", "other")).row()
    .text("✖️ Cancel", cb("adm", "home"));
  await ctx.reply("<b>New product · Step 3/6</b>\nWhat type is it?", { parse_mode: "HTML", reply_markup: kb });
}

/**
 * Developer API keys — WHO each one belongs to, first. This screen used to
 * list only the key's own name with a Revoke button, so there was no telling
 * which reseller a key was. Now each key is a row "🟢 @handle (Name) · key",
 * opening a Manage screen; paged and searchable.
 */
async function apiKeysView(ctx: Ctx, page = ctx.session.apiKeyPage ?? 1): Promise<void> {
  const search = ctx.session.apiKeySearch;
  const keys = await listApiKeys(search ? { search } : {});
  const PAGE = 10;
  const pages = Math.max(1, Math.ceil(keys.length / PAGE));
  const pg = Math.min(Math.max(1, page), pages);
  ctx.session.apiKeyPage = pg;
  const shown = keys.slice((pg - 1) * PAGE, pg * PAGE);
  const kb = new InlineKeyboard().text("➕ New API key", cb("adm", "apinew")).row();
  kb.text(search ? `🔎 “${search.slice(0, 16)}” — clear` : "🔎 Find reseller / key", cb("adm", search ? "apiksclr" : "apiks")).row();
  const who = (k: (typeof keys)[number]): string => k.owner
    ? `${k.owner.label}${k.owner.handle && k.owner.firstName ? ` (${k.owner.firstName})` : ""}`
    : "Shop key (no customer)";
  const lines = [
    "🔑 <b>Developer API keys</b>",
    `${keys.filter((k) => !k.revokedAt).length} active · ${keys.length} total${search ? ` · matching “${escapeHtml(search)}”` : ""}`,
    "",
  ];
  for (const k of shown) {
    const state = k.revokedAt ? "🚫" : "🟢";
    lines.push(
      `${state} <b>${escapeHtml(who(k))}</b>${k.owner?.telegramId ? ` · <code>${k.owner.telegramId}</code>` : ""}`,
      `      🔑 ${escapeHtml(k.name)} · <code>${k.prefix}…</code> · ${k.canPurchase ? "🛒 can buy" : "👀 read-only"} · ${k.callCount} calls · last used ${k.lastUsedAt ? k.lastUsedAt.toISOString().slice(0, 10) : "never"}`,
    );
    kb.text(`${state} ${who(k).slice(0, 22)} · ⚙️ Manage`, cb("adm", "apik", k.id)).row();
  }
  if (keys.length === 0) lines.push(search ? "No key matches that." : "No keys yet. Create one to give partners API access.");
  if (pages > 1) {
    if (pg > 1) kb.text("◀️ Prev", cb("adm", "apikpg", String(pg - 1)));
    kb.text(`${pg}/${pages}`, cb("mnu", "noop"));
    if (pg < pages) kb.text("Next ▶️", cb("adm", "apikpg", String(pg + 1)));
    kb.row();
  }
  kb.text("◀️ Back", cb("adm", "home"));
  await show(ctx, lines.join("\n"), kb, true);
}

/** One key: whose it is, what it can do, and every action on it. */
async function apiKeyDetailView(ctx: Ctx, id: string): Promise<void> {
  const k = await getApiKeyAdmin(id);
  const kb = new InlineKeyboard();
  if (!k) { kb.text("◀️ API keys", cb("adm", "apikeys")); await show(ctx, "That key no longer exists.", kb, true); return; }
  const o = k.owner;
  const lines = [
    `🔑 <b>${escapeHtml(o ? o.label : "Shop key (no customer)")}</b>${o?.handle && o.firstName ? ` — ${escapeHtml(o.firstName)}` : ""}`,
    o?.telegramId ? `🆔 Telegram ID: <code>${o.telegramId}</code>` : "",
    "",
    `Key: <b>${escapeHtml(k.name)}</b> · <code>${k.prefix}…</code>`,
    `Status: ${k.revokedAt ? `🚫 revoked ${k.revokedAt.toISOString().slice(0, 10)}` : "🟢 active"}${k.expiresAt ? ` · expires ${k.expiresAt.toISOString().slice(0, 10)}` : ""}`,
    `Access: ${k.canPurchase ? "🛒 catalogue + buying (wallet)" : "👀 read-only"} — <i>${escapeHtml(k.scopes.join(", "))}</i>`,
    `Usage: <b>${k.callCount}</b> calls · last used ${k.lastUsedAt ? k.lastUsedAt.toISOString().slice(0, 16).replace("T", " ") : "never"} · ${k.rateLimitPerMin}/min`,
    `Created: ${k.createdAt.toISOString().slice(0, 10)}`,
    ...(o ? [
      "",
      `💰 Wallet: <b>${k.wallet ? fmt(Number(k.wallet.balanceMinor), k.wallet.currency) : "—"}</b>`,
      `📦 Paid orders: <b>${k.orders}</b> · 🏷 Own selling prices set: <b>${k.sellPrices}</b>`,
      k.otherActiveKeys > 0 ? `⚠️ This reseller has <b>${k.otherActiveKeys}</b> other active key(s).` : "",
    ] : []),
  ].filter((l) => l !== "");
  if (!k.revokedAt) {
    kb.add(k.canPurchase
      ? sbtn("👀 Make read-only", cb("adm", "apiro", k.id), "primary")
      : sbtn("🛒 Allow buying (wallet)", cb("adm", "apiup", k.id), "success")).row();
    kb.add(sbtn("🗑 Revoke this key", cb("adm", "apirevq", k.id), "danger")).row();
  } else {
    kb.add(sbtn("♻️ Re-activate", cb("adm", "apireact", k.id), "success")).row();
  }
  if (o) {
    if (k.sellPrices > 0) kb.add(sbtn(`♻️ Reset all ${k.sellPrices} selling price(s)`, cb("adm", "apiprq", k.id), "danger")).row();
    kb.text("👤 Customer profile", cb("adm", "uinfo", o.id)).text("📦 Their orders", cb("adm", "uord", o.id)).row();
  }
  kb.text("◀️ API keys", cb("adm", "apikeys"));
  await show(ctx, lines.join("\n"), kb, true);
}

async function groupsView(ctx: Ctx): Promise<void> {
  const targets = await listPostTargets();
  const kb = new InlineKeyboard();
  const lines = [
    "📣 <b>Groups &amp; Channels</b>",
    "",
    "To add one: add this bot to your group/channel (as admin for channels), then send <code>/registergroup</code> there.",
    "Then open any product → <b>📣 Post to groups</b>.",
    "",
  ];
  if (targets.length === 0) lines.push("No groups registered yet.");
  for (const t of targets.slice(0, 15)) {
    lines.push(`• ${escapeHtml(t.title ?? t.chatId)}${t.active ? "" : " (inactive)"}`);
    kb.text(`🗑 Remove ${(t.title ?? t.chatId).slice(0, 18)}`, cb("adm", "grpdel", t.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "home"));
  await show(ctx, lines.join("\n"), kb, true);
}

/**
 * Crypto terminal settings: NOWPayments keys + which networks customers see.
 * Every payment gets its own deposit address from NOWPayments, so nothing
 * here asks for wallet addresses.
 */
async function cryptoView(ctx: Ctx): Promise<void> {
  const [creds, enabled] = await Promise.all([getNowPaymentsCreds(), getEnabledCryptoNetworks()]);
  const kb = new InlineKeyboard();
  const lines = [
    "🌐 <b>Crypto terminal</b>",
    "",
    creds
      ? `🔑 NOWPayments key: <code>…${escapeHtml(creds.apiKey.slice(-4))}</code> ✅`
      : "🔑 NOWPayments key: <b>not set</b> — tap <b>Set API key</b> below.",
    `📡 Networks on: <b>${enabled.length}</b> of ${CRYPTO_NETWORKS.length}`,
    "",
    "Each customer payment gets a <b>fresh deposit address</b> on the network they choose; it confirms automatically (IPN + a 60 s poll) and delivers like Binance.",
    "",
    "<b>Setup (once):</b> account.nowpayments.io → Store settings → <b>API keys</b> (copy) and <b>IPN secret</b> (generate &amp; copy) → enable the coins you want under <b>Coins</b> → set your payout wallet. Then tap <b>🧪 Test</b>.",
    "",
    "Tap a network to turn it on/off:",
  ];
  let i = 0;
  for (const n of CRYPTO_NETWORKS) {
    const on = enabled.includes(n.code);
    kb.text(`${on ? "✅" : "☐"} ${n.label}`, cb("adm", "cryptotg", n.code));
    if (++i % 2 === 0) kb.row();
  }
  if (i % 2 === 1) kb.row();
  kb.text("🔑 Set API key + IPN secret", cb("adm", "npkey")).text("🧪 Test", cb("adm", "nptest")).row();
  if (creds) kb.text("🗑 Remove keys", cb("adm", "npclear")).row();
  kb.text("◀️ Back", cb("adm", "m_pay"));
  await show(ctx, lines.join("\n"), kb, true);
}

/** Switch UPI / Binance Pay on or off, and cap UPI by order value. */
async function railsView(ctx: Ctx): Promise<void> {
  const r = await getPaymentRails();
  const cfg = loadConfig();
  const kb = new InlineKeyboard();
  const lines = [
    "🎛 <b>Payment methods</b>",
    "",
    `🪙 Binance Pay: ${cfg.BINANCE_PAY_UID ? (r.binanceEnabled ? "<b>ON</b> ✅" : "<b>OFF</b> ⛔") : "<i>not configured (BINANCE_PAY_UID)</i>"}`,
    `🇮🇳 UPI: ${cfg.UPI_ID ? (r.upiEnabled ? "<b>ON</b> ✅" : "<b>OFF</b> ⛔") : "<i>not configured (UPI_ID)</i>"}`,
    `🔝 UPI limit: ${r.upiMaxMinor ? `orders up to <b>₹${(r.upiMaxMinor / 100).toFixed(0)}</b> — bigger orders get crypto / Binance only` : "<b>no limit</b>"}`,
    `🔗 Binance pay link: ${r.binancePayLink ? `<b>set</b> ✅ — customers get a "⚡ Pay in Binance app" button + QR` : "<i>not set</i> — customers send to your Pay ID by hand"}`,
    "",
    "Changes apply instantly in the bot. Crypto networks are managed under 🌐 Crypto terminal.",
  ];
  kb.text(`${r.binanceEnabled ? "⛔ Turn Binance Pay OFF" : "✅ Turn Binance Pay ON"}`, cb("adm", "railbin")).row();
  kb.text(`${r.upiEnabled ? "⛔ Turn UPI OFF" : "✅ Turn UPI ON"}`, cb("adm", "railupi")).row();
  kb.text("🔝 Set UPI order limit", cb("adm", "railmax")).text("♾ No UPI limit", cb("adm", "railmax0")).row();
  kb.text(r.binancePayLink ? "🔗 Change Binance pay link" : "🔗 Set Binance pay link", cb("adm", "railblink"));
  if (r.binancePayLink) kb.text("🗑 Remove link", cb("adm", "railblink0"));
  kb.row();
  kb.text("◀️ Back", cb("adm", "m_pay"));
  await show(ctx, lines.join("\n"), kb, true);
}

/**
 * Self-hosted crypto terminal: a 12-word seed on this server, a fresh address
 * per payment, auto-sweep to the operator's own wallet. No processor, no KYC.
 */
/** Where the web shop lives by default: https://api.<domain>/shop (the API host already has its certificate). */
function webShopUrl(): string | null {
  return webShopBaseUrl();
}

/** 🌐 Website images: the gallery on the web shop's product page. */
async function webImagesView(ctx: Ctx, productId: string): Promise<void> {
  const { images, botImage } = await getProductWebImages(productId);
  const kb = new InlineKeyboard();
  images.forEach((u, i) => {
    kb.url(`${i === 0 ? "⭐" : "🖼"} ${i + 1}`, u);
    if (i > 0) kb.text("⭐ Make main", cb("adm", "pwimgmain", `${productId}~${i}`));
    kb.text("🗑", cb("adm", "pwimgrm", `${productId}~${i}`)).row();
  });
  if (images.length < 8) kb.add(sbtn("➕ Add image", cb("adm", "pwimgadd", productId), "success")).row();
  if (botImage && !images.includes(botImage)) kb.text("📋 Use the bot's image", cb("adm", "pwimgbot", productId)).row();
  if (images.length) kb.text("🧹 Remove all", cb("adm", "pwimgclr", productId)).row();
  kb.text("◀️ Back", cb("adm", "prod", productId));
  await show(ctx, [
    "🌐 <b>Website images</b>",
    "",
    "Pictures for this product on the <b>web shop</b> (and the Mini App): the first is the main picture on the product card; the others are a gallery on the product page.",
    "",
    images.length ? `${images.length} image(s). Tap a number to open it.` : (botImage ? "None yet — the website uses the bot image." : "None yet — the website shows the product's emoji."),
  ].join("\n"), kb, true);
}

/** Store an admin's photo / file / link as a website image (hosted on our /media, so a web page can show it). */
export async function addWebImageFromAdmin(ctx: Ctx, src: { fileId?: string; url?: string }): Promise<void> {
  const productId = ctx.session.admProductId ?? "";
  if (!productId) { await ctx.reply("That product expired — open it again and tap 🌐 Website images."); return; }
  let hosted: string | null = null;
  try {
    if (src.fileId) {
      const f = await ctx.api.getFile(src.fileId);
      if (f.file_path) hosted = await hostImageFromUrl(`https://api.telegram.org/file/bot${loadConfig().BOT_TOKEN}/${f.file_path}`, `web-${productId.slice(-6)}`);
    } else if (src.url) {
      hosted = await hostImageFromUrl(src.url, `web-${productId.slice(-6)}`);
      if (!hosted && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(src.url)) hosted = src.url;
    }
  } catch { hosted = null; }
  // Keep listening: the admin usually sends several pictures in a row.
  ctx.session.awaiting = "admin_p_webimg";
  ctx.session.admProductId = productId;
  if (!hosted) {
    await ctx.reply("⚠️ Couldn't store that image. Send it as a <b>photo</b>, or a direct https image link (.jpg/.png). If photos never work, PUBLIC_API_URL is not set on the server.", { parse_mode: "HTML" });
    return;
  }
  const r = await addProductWebImage(productId, hosted);
  if (!r.ok) { await ctx.reply(`⚠️ Not added: ${r.reason ?? "error"}.`); ctx.session.awaiting = null; return webImagesView(ctx, productId); }
  await ctx.reply(`✅ Image ${r.count} added to the website.${r.count < 8 ? " Send another, or tap below when done." : ""}`, {
    reply_markup: new InlineKeyboard().text("✔️ Done", cb("adm", "pwimg", productId)),
  });
  if (r.count >= 8) { ctx.session.awaiting = null; await webImagesView(ctx, productId); }
}

/** ✉️ How the shop sends email (login codes, order emails) + Google login keys. */
async function webMailView(ctx: Ctx): Promise<void> {
  const [m, g] = await Promise.all([loadMailSettings(true), getGoogleCreds(true)]);
  const url = webShopUrl();
  const kb = new InlineKeyboard();
  kb.add(sbtn("📮 Direct from this server (own domain, no mailbox)", cb("adm", "wmdirect"), "success")).row();
  if (m.mode === "direct") kb.add(sbtn("📋 DNS records for direct email", cb("adm", "wmdirdns"), "primary")).row();
  kb.text("⚡ Use my Gmail", cb("adm", "wmgmail")).row();
  kb.text("🏢 My domain / other SMTP", cb("adm", "wmsmtp")).text("🌐 Resend", cb("adm", "wmresend")).row();
  if (m.mode !== "none") {
    kb.add(sbtn("📨 Send a test email", cb("adm", "wmtest"), "primary")).row();
    kb.text("🔎 Check SPF / DKIM / DMARC", cb("adm", "wmdns")).row();
  }
  kb.text(g.id ? "🔑 Change Google login keys" : "🔑 Add Google login keys", cb("adm", "wmgoogle")).row();
  if (m.source === "panel") kb.text("🗑 Remove email settings", cb("adm", "wmdel")).row();
  if (g.id) kb.text("🗑 Remove Google keys", cb("adm", "wmgdel")).row();
  kb.text("◀️ Back", cb("adm", "wshop"));
  const status = m.mode === "smtp"
    ? `✅ <b>On</b> — SMTP <code>${escapeHtml(m.host)}:${m.port}</code> as <code>${escapeHtml(m.from)}</code>${m.source === "env" ? " (from .env)" : ""}`
    : m.mode === "resend" ? `✅ <b>On</b> — Resend as <code>${escapeHtml(m.from)}</code>${m.source === "env" ? " (from .env)" : ""}`
    : m.mode === "direct" ? `✅ <b>On</b> — 📮 direct from this server as <code>${escapeHtml(m.from)}</code> (DKIM <code>${escapeHtml(m.dkimSelector)}</code>)`
    : "❌ <b>Off</b> — the website shows only Telegram login until this is set.";
  await show(ctx, [
    "✉️ <b>Email & login setup</b>",
    "",
    `<b>Email:</b> ${status}`,
    `<b>Google login:</b> ${g.id ? "✅ On" : "❌ Off"}`,
    "",
    "When email is on, the website offers <b>Continue with Email</b> (a 6-digit code from <i>your</i> address) and sends order emails. When Google keys are set, it adds <b>Continue with Google</b>.",
    "",
    "<b>📮 Direct</b> (recommended for your own domain): this server signs and delivers the mail itself — no mailbox, no outside service. Add the 3 DNS records it shows (SPF, DKIM, DMARC) and set the server's reverse DNS (PTR).",
    "<b>Gmail:</b> ⚡ Gmail — needs your Gmail and an <b>App Password</b> (Google Account → Security → 2-Step Verification → App passwords). Gmail already signs its mail (SPF/DKIM/DMARC), nothing to set in DNS.",
    "<b>Own domain</b> (you@yourshop.com): use your mail host's SMTP, then 🔎 Check SPF / DKIM / DMARC — it lists the exact DNS records to add.",
    "<b>Server blocks mail ports?</b> 🌐 Resend sends over HTTPS.",
    url ? `\nGoogle: in Google Cloud → Credentials → OAuth client (Web), add this redirect URI:\n<code>${escapeHtml(url.replace(/\/shop$/, ""))}/api/v1/shop/auth/google/callback</code>` : "",
  ].filter(Boolean).join("\n"), kb, true);
}

/** 🎆 Telegram's full-screen message effects on /start and on delivery. */
async function effectsView(ctx: Ctx): Promise<void> {
  const fx = await getStartEffect();
  const kb = new InlineKeyboard();
  const keys = Object.keys(MESSAGE_EFFECTS) as Array<keyof typeof MESSAGE_EFFECTS>;
  for (const k of keys) kb.text(`${fx.effect === k ? "✅ " : ""}${MESSAGE_EFFECTS[k].label}`, cb("adm", "fxset", "s", k));
  kb.row().text(`${fx.effect === "off" ? "✅ " : ""}🚫 Off`, cb("adm", "fxset", "s", "off")).row();
  kb.text(fx.every ? "🔁 Returning customers too: ON (max every 6 h)" : "🔁 Returning customers too: OFF (first visit only)", cb("adm", "fxset", "e", fx.every ? "0" : "1")).row();
  for (const k of keys) kb.text(`${fx.onDelivery === k ? "✅ " : ""}${MESSAGE_EFFECTS[k].emoji}`, cb("adm", "fxset", "d", k));
  kb.text(`${fx.onDelivery === "off" ? "✅ " : ""}🚫`, cb("adm", "fxset", "d", "off")).row();
  kb.add(sbtn("👀 Preview on my chat", cb("adm", "fxtry"), "primary")).row();
  kb.text("◀️ Back", cb("adm", "m_content"));
  await show(ctx, [
    "🎆 <b>Screen effects</b>",
    "",
    "Telegram plays a full-screen animation over the chat (confetti, fire, hearts…) when the message arrives — free for every customer, no Premium needed.",
    "",
    `<b>On /start:</b> ${fx.effect === "off" ? "🚫 off" : MESSAGE_EFFECTS[fx.effect].label} — ${fx.every ? "new and returning customers (a returning one sees it at most every 6 h; the big emoji removes itself after 8 s)" : "first visit only"}`,
    `<b>On order delivery:</b> ${fx.onDelivery === "off" ? "🚫 off" : MESSAGE_EFFECTS[fx.onDelivery].label}`,
    "",
    "Row 1 = /start effect · last row = delivery effect.",
  ].join("\n"), kb, true);
}

/** A friendly reason for a failed test email. */
function mailErrorHelp(e: unknown, port?: number): string {
  const msg = String(e instanceof Error ? e.message : e);
  if (/port 25/i.test(msg) || (/timeout|ETIMEDOUT|ECONNREFUSED|EHOSTUNREACH/i.test(msg) && port === undefined)) return "The server could not reach the other mail server on <b>port 25</b>. Your VPS provider may block it — ask their support to open outgoing port 25, or use 🌐 Resend meanwhile.";
  if (/timeout|ETIMEDOUT|ECONNREFUSED|EHOSTUNREACH|closed/i.test(msg)) return `Your server could not reach the mail server${port ? ` on port ${port}` : ""}. Many VPS hosts block mail ports — try port 587 (or 465), or use 🌐 Resend (sends over HTTPS).`;
  if (/AUTH|535|534|Username and Password|credentials/i.test(msg)) return "Wrong username or password. For Gmail use an <b>App Password</b> (16 letters), not your normal password — and 2-Step Verification must be on.";
  if (/ENOTFOUND|getaddrinfo/i.test(msg)) return "That mail server name doesn't exist — check the SMTP host.";
  if (/sender|from|domain|not verified|550|553|554/i.test(msg)) return "The mail server refused the From address — it must be an address that account may send as (for Resend: a verified domain).";
  return "See the error above.";
}

async function testMail(ctx: Ctx, to: string): Promise<void> {
  const m = await loadMailSettings(true);
  const store = escapeHtml(loadConfig().STORE_NAME);
  try {
    await sendMailNow({ to, subject: `${loadConfig().STORE_NAME} — test email ✅`, html: `<div style="font-family:Arial,sans-serif"><h2>It works ✅</h2><p>This is a test from <b>${store}</b>. Login codes and order emails will look like they come from here.</p></div>` });
    await ctx.reply(`✅ <b>Test email sent</b> to <code>${escapeHtml(to)}</code>. Check the inbox — and Spam. If it landed in Spam, tap 🔎 Check SPF / DKIM / DMARC.`, { parse_mode: "HTML" });
  } catch (e) {
    await ctx.reply(`❌ <b>Test failed</b>\n<code>${escapeHtml(String(e instanceof Error ? e.message : e).slice(0, 300))}</code>\n\n${mailErrorHelp(e, m.mode === "direct" ? undefined : m.port)}`, { parse_mode: "HTML" });
  }
  await webMailView(ctx);
}

/** 🛒 Web shop: on/off, its address, and linking it to the bot's 🌐 buttons. */
async function webShopAdminView(ctx: Ctx): Promise<void> {
  const [on, site] = await Promise.all([getWebShopEnabled(), getShopWebsite()]);
  const url = webShopUrl();
  const kb = new InlineKeyboard();
  kb.add(sbtn(on ? "🟢 Web shop: ON — tap to close" : "🔴 Web shop: OFF — tap to open", cb("adm", "wshoptog"), on ? "success" : "danger")).row();
  if (url) kb.url("🌐 Open the web shop", url).row();
  if (url && site && !isWebShopUrl(site)) kb.text("🔗 Use it for the bot's 🌐 Website buttons", cb("adm", "wshoplink")).row();
  kb.add(sbtn("✉️ Email & Google login setup", cb("adm", "wmail"), "primary")).row();
  kb.text("◀️ Back", cb("adm", "m_content"));
  await show(ctx, [
    "🛒 <b>Web shop</b>",
    "",
    "Your shop as a normal website: same products, prices, stock, wallet and orders as the bot. Customers log in with Telegram, pay from the wallet (top up with crypto right there), and get their keys on the page and in Telegram.",
    "",
    url ? `🔗 Address: <code>${escapeHtml(url)}</code>` : "⚠️ Set PUBLIC_API_URL (https) in .env to get the address.",
    site && !isWebShopUrl(site)
      ? `🌐 Bot website buttons open your other website: <code>${escapeHtml(site)}</code>`
      : on && url ? "✅ <b>Synced:</b> every product's 🌐 Buy on our website button opens <b>that product</b> on the web shop; the menu and quick bar open its home page. Automatic for new products too." : "",
    "",
    "<b>Login:</b> customers choose ✈️ <b>Telegram</b> (they confirm in this bot — no BotFather setup) or ✉️ <b>Email</b> (a 6-digit code).",
    emailLoginAvailable() ? "✉️ Email login: <b>ON</b>" : "✉️ Email login: <b>OFF</b> — set <code>SMTP_HOST</code>, <code>SMTP_USER</code>, <code>SMTP_PASS</code>, <code>EMAIL_FROM</code> (or Resend) in .env, then deploy.",
    "",
    "<b>Own domain:</b> point its DNS A record to the server, set <code>SHOP_DOMAIN=yourdomain.com</code> in .env, run <code>./infrastructure/scripts/get-shop-cert.sh full</code>, then /setdomain to the new domain. The bot's 🌐 buttons switch to the new domain by themselves.",
  ].filter(Boolean).join("\n"), kb, true);
}

/** 🎨 The order-feed post's emoji, one per slot — premium emoji welcome. */
async function feedEmojiView(ctx: Ctx): Promise<void> {
  const c = await getChannelsConfig();
  const kb = new InlineKeyboard();
  const slots = Object.entries(FEED_EMOJI_SLOTS) as Array<[FeedEmojiSlot, { def: string; label: string }]>;
  for (const [k, v] of slots) {
    const cur = c.feedEmoji[k];
    const id = cur?.match(/emoji-id="(\d+)"/)?.[1];
    const glyph = cur ? cur.replace(/<[^>]+>/g, "") : v.def;
    kb.add(sbtn(`${glyph} ${v.label}${cur ? (id ? " ⭐" : " ✏️") : ""}`, cb("adm", "chfe", k), undefined, id)).row();
  }
  kb.add(sbtn("👁 Preview (sent here)", cb("adm", "chfeprev"), "primary")).row();
  if (Object.keys(c.feedEmoji).length) kb.text("♻️ Reset all to default", cb("adm", "chfereset")).row();
  kb.text("◀️ Back", cb("adm", "chans"));
  await show(ctx, [
    "🎨 <b>Order feed emoji</b>",
    "",
    "Tap a line, then send <b>one emoji</b> — a <b>premium (custom) emoji</b> works too. ⭐ = premium set, ✏️ = changed.",
    "",
    "Every post in your order-feed group / channel uses these. Posts say <b>Someone just bought…</b> (no name, no id); API orders say <b>New API order</b>.",
  ].join("\n"), kb, true);
}

/** 📢 Channels & groups: must-join list and order-feed list. */
async function channelsView(ctx: Ctx): Promise<void> {
  const c = await getChannelsConfig();
  const kb = new InlineKeyboard();
  const icon = (x: LinkedChat) => (x.type === "channel" ? "📢" : "👥");
  kb.add(sbtn(c.forceJoin ? "🔒 Must-join: ON — tap to turn off" : "🔓 Must-join: OFF — tap to turn on", cb("adm", "chfj"), c.forceJoin ? "success" : "danger")).row();
  for (const x of c.mustJoin) kb.text(`🗑 ${icon(x)} ${x.title.slice(0, 30)}`, cb("adm", "chrm", `m~${x.chatId}`)).row();
  kb.add(sbtn("➕ Add must-join channel / group", cb("adm", "chadd", "must"), "primary")).row();
  if (c.mustJoin.length || c.orderFeed.length) kb.add(sbtn("🧪 Test the join check", cb("adm", "chtest"), "success")).row();
  for (const x of c.orderFeed) kb.text(`🗑 ${icon(x)} ${x.title.slice(0, 30)}`, cb("adm", "chrm", `f~${x.chatId}`)).row();
  kb.add(sbtn("➕ Add order-feed channel / group", cb("adm", "chadd", "feed"), "primary")).row();
  kb.text(c.feedShowPrice ? "💰 Feed shows price: ON" : "💰 Feed shows price: OFF", cb("adm", "chprice")).row();
  kb.text(c.feedMustJoin ? "🔒 Order feed must be joined too: ON" : "🔓 Order feed must be joined too: OFF", cb("adm", "chfeedmj")).row();
  const rateLabel = (p: number) => (p >= 100 ? "every order" : p === 50 ? "about 1 in 2" : p === 33 ? "about 1 in 3" : "about 1 in 5");
  kb.text(`🎲 Orders posted: ${rateLabel(c.feedRatePct)} — tap to change`, cb("adm", "chfeedrate")).row();
  kb.text("🎨 Feed emoji & 👁 preview", cb("adm", "chfeemo")).row();
  kb.text("◀️ Back", cb("adm", "m_content"));
  await show(ctx, [
    "📢 <b>Channels & groups</b>",
    "",
    "🔒 <b>Must join</b> — customers can't use the bot (shop, wallet, buy…) until they have joined <b>all</b> of these. Leaving locks them out again within ~2 minutes.",
    c.mustJoin.length ? c.mustJoin.map((x) => `${icon(x)} <b>${escapeHtml(x.title)}</b>${x.link ? "" : " ⚠️ no join link"}`).join("\n") : "<i>None yet.</i>",
    c.mustJoin.length && !c.forceJoin ? "<i>(switched off — nobody is asked to join)</i>" : "",
    "",
    `🔔 <b>Order feed</b> — "Someone just bought …" posts, with no name or id${c.feedRatePct < 100 ? ", for a random share of orders (at least one every 6 h)" : ", for every paid order"}${c.feedMustJoin ? ". Customers must join it too" : ""}.`,
    c.orderFeed.length ? c.orderFeed.map((x) => `${icon(x)} <b>${escapeHtml(x.title)}</b>`).join("\n") : "<i>None yet.</i>",
    "",
    "<i>Add the bot to each chat first — as an <b>admin</b> in channels. Tap a 🗑 row to remove it. Admins are never asked to join.</i>",
  ].filter((l) => l !== "").join("\n"), kb, true);
}

/** Turn what the admin sent (@name, t.me link, forwarded post, "id link") into a chat the bot can use. */
async function resolveLinkedChat(ctx: Ctx, raw: string, kind: "mustJoin" | "orderFeed"): Promise<{ ok: true; chat: LinkedChat; warn?: string } | { ok: false; reason: string }> {
  const msg = ctx.message as unknown as { forward_origin?: { type?: string; chat?: { id: number } } } | undefined;
  const fo = msg?.forward_origin;
  let ref: string | number | null = fo?.type === "channel" && fo.chat ? fo.chat.id : null;
  const t = raw.trim();
  const linkGiven = t.match(/https?:\/\/t\.me\/\+?[A-Za-z0-9_-]+/)?.[0] ?? null;
  if (ref === null) {
    const idTok = t.match(/-?\d{6,}/)?.[0];
    const user = t.match(/(?:t\.me\/|@)([A-Za-z][A-Za-z0-9_]{3,})/)?.[1];
    ref = idTok ?? (user ? `@${user}` : null);
  }
  if (ref === null) return { ok: false, reason: "Send its @username, a t.me/… link, forward a post from it, or send <code>id invite-link</code>." };
  let chat: Awaited<ReturnType<Ctx["api"]["getChat"]>>;
  try { chat = await ctx.api.getChat(ref); } catch {
    return { ok: false, reason: "I can't see that chat. Add this bot to it first (as <b>admin</b> in a channel), then send it again." };
  }
  if (chat.type === "private") return { ok: false, reason: "That is a person, not a channel or group." };
  let status = "";
  try { status = (await ctx.api.getChatMember(chat.id, ctx.me.id)).status; } catch { /* not in it */ }
  const isAdmin = status === "administrator" || status === "creator";
  if (chat.type === "channel" && !isAdmin) return { ok: false, reason: `Make this bot an <b>admin</b> of the channel first — it needs that to ${kind === "orderFeed" ? "post there" : "see who joined"}.` };
  if (!isAdmin && status !== "member") return { ok: false, reason: "Add this bot to the group first, then send it again." };
  const username = "username" in chat && chat.username ? chat.username : null;
  let link: string | null = username ? `https://t.me/${username}` : linkGiven ?? ("invite_link" in chat && chat.invite_link ? chat.invite_link : null);
  if (!link && isAdmin) link = await ctx.api.exportChatInviteLink(chat.id).catch(() => null);
  const title = "title" in chat && chat.title ? chat.title : "Chat";
  return {
    ok: true,
    chat: { chatId: String(chat.id), title, link, type: chat.type },
    ...(!link ? { warn: "No join link, so customers can't be asked to join it — give the bot \"Invite users\" rights, or send the id with an invite link." }
      : !isAdmin && kind === "mustJoin" ? { warn: "The bot is only a member here — make it an <b>admin</b> so it can always see who joined (groups with hidden members) and approve join requests." } : {}),
  };
}

async function terminalView(ctx: Ctx): Promise<void> {
  const [seeded, cfg, stats, waiting] = await Promise.all([hasTerminalSeed(), getTerminalConfig(), terminalStats().catch(() => null), terminalWaitingTotals().catch(() => [])]);
  const fp = seeded ? await terminalFingerprint() : "";
  const kb = new InlineKeyboard();
  const lines = [
    "🔐 <b>Private crypto terminal</b>",
    "",
    seeded ? `🔑 Seed: <b>loaded</b> (id <code>${fp}</code>)` : "🔑 Seed: <b>none yet</b> — create one or import your 12 words.",
    stats ? `📊 Open: <b>${stats.open}</b> · Paid 24h: <b>${stats.paid24h}</b> (${stats.usd24h.toFixed(2)})` : "",
    waiting.length
      ? `💰 <b>Waiting on the terminal:</b>\n${waiting.map((w) => `• ${w.amount.toFixed(w.amount < 1 ? 6 : 2)} ${escapeHtml(w.asset)} (${escapeHtml(w.label)}) · ${w.payments} payment(s)`).join("\n")}`
      : "💰 Nothing waiting on the terminal.",
    "",
    cfg.autoSweep
      ? "🔁 <b>Auto-transfer is ON</b> — received money is moved to your payout wallet automatically."
      : "✋ <b>Auto-transfer is OFF</b> — received money stays on the terminal until <b>you</b> tap 💸 Withdraw.",
    "",
    "Every order / deposit gets a <b>fresh address</b> from this seed on the network the customer picks. The worker watches the chain and delivers on confirmation.",
    "",
    "<b>Per network:</b> tap the name to turn it on/off, 🏦 to set where swept funds go (your Trust Wallet address on that network). A network is live only when it is ON <i>and</i> has a payout address.",
    "⛽ BEP20 / Polygon / TRC20 sweeps need a little gas on the main address — see Gas balances.",
  ].filter((l) => l !== "");
  for (const c of TERMINAL_CHAINS) {
    const on = cfg.enabled.includes(c.code);
    const payout = cfg.payout[c.code];
    kb.text(`${on ? "✅" : "☐"} ${c.asset} · ${c.chainLabel}`, cb("adm", "tmtg", c.code));
    kb.text(payout ? `🏦 …${payout.slice(-6)}` : "🏦 set payout", cb("adm", "tmpay", c.code)).row();
  }
  if (!seeded) kb.text("🆕 Create 12-word seed", cb("adm", "tmnew")).text("📥 Import seed", cb("adm", "tmimport")).row();
  else {
    kb.add(sbtn("💸 Withdraw to my wallet now", cb("adm", "tmsweep"), "success")).row();
    kb.add(sbtn("🔎 Re-check customer payments (14 days)", cb("adm", "tmrecheck"), "primary")).row();
    kb.text(cfg.autoSweep ? "🔁 Auto-transfer: ON — turn off" : "✋ Auto-transfer: OFF — turn on", cb("adm", "tmauto", cfg.autoSweep ? "0" : "1")).row();
    kb.text("⛽ Gas balances", cb("adm", "tmgas")).text("🛡 Payment safety", cb("adm", "tmsafe")).row();
    kb.text("📜 Recent payments", cb("adm", "tmrecent")).text("🗑 Remove seed", cb("adm", "tmdel")).row();
  }
  kb.text("◀️ Back", cb("adm", "m_pay"));
  await show(ctx, lines.join("\n"), kb, true);
}

async function renewalView(ctx: Ctx): Promise<void> {
  const c = await getRenewalConfig();
  const kb = new InlineKeyboard()
    .text(c.enabled ? "⛔ Turn OFF" : "✅ Turn ON", cb("adm", "renewtog")).row()
    .text(`📅 Days before: ${c.daysBefore}`, cb("adm", "renewdays")).text(`💸 Discount: ${c.pct}%`, cb("adm", "renewpct")).row()
    .text("◀️ Back", cb("adm", "m_mkt"));
  await show(ctx, [
    "🔁 <b>Renewal reminders</b>",
    "",
    `Status: <b>${c.enabled ? "ON ✅" : "OFF ⛔"}</b> · ${c.daysBefore} day(s) before expiry · renewal discount <b>${c.pct}%</b>`,
    "",
    "Every time-limited item (30-day accounts, monthly plans…) gets ONE reminder before it expires, with a 🔁 Renew button that puts the same product in the cart with the discount applied. Runs hourly.",
  ].join("\n"), kb, true);
}

async function comboView(ctx: Ctx): Promise<void> {
  const c = await getComboConfig();
  const kb = new InlineKeyboard()
    .text(c.enabled ? "⛔ Turn OFF" : "✅ Turn ON", cb("adm", "combotog")).row()
    .text(`💸 Discount: ${c.pct}%`, cb("adm", "combopct")).text(`🛒 From ${c.minProducts} products`, cb("adm", "combomin")).row()
    .text("◀️ Back", cb("adm", "m_mkt"));
  await show(ctx, [
    "🎁 <b>Combo deal</b>",
    "",
    `Status: <b>${c.enabled ? "ON ✅" : "OFF ⛔"}</b> · <b>${c.pct}%</b> off the whole cart from <b>${c.minProducts}</b> different products`,
    "",
    "Applied automatically at checkout (never stacks with a coupon the customer typed). The checkout also shows <b>\"Customers also bought\"</b> suggestions from real co-purchases, with one-tap ➕ Add — that part is always on.",
  ].join("\n"), kb, true);
}

async function riskView(ctx: Ctx): Promise<void> {
  const c = await getRiskConfig();
  const kb = new InlineKeyboard()
    .text(`💵 First-order cap: ${c.newUserMaxUsd > 0 ? `$${c.newUserMaxUsd}` : "off"}`, cb("adm", "riskcap")).text(`⏱ New for ${c.newUserHours}h`, cb("adm", "riskhrs")).row()
    .text(`📦 Orders per day: ${c.maxOrdersPerDay > 0 ? c.maxOrdersPerDay : "unlimited"}`, cb("adm", "riskorders")).row()
    .text("◀️ Back", cb("adm", "m_sec"));
  await show(ctx, [
    "🛡 <b>Order limits</b>",
    "",
    "<b>First-order cap</b> — " + (c.newUserMaxUsd > 0
      ? `accounts younger than <b>${c.newUserHours} h</b> with no completed order cannot place an order above <b>$${c.newUserMaxUsd}</b>. They are told to start smaller; you get an alert.`
      : "off. New accounts can order any amount."),
    "",
    "<b>Orders per day</b> — " + (c.maxOrdersPerDay > 0
      ? `each customer can place at most <b>${c.maxOrdersPerDay}</b> orders in any 24 hours (cancelled/expired ones don't count).`
      : "unlimited. Anyone can place as many orders as they like."),
    "",
    "<i>These are the only two limits in the shop; everything else (quantity per order, wallet size) is unrestricted. Both can also be changed from the web portal → Store Features.</i>",
  ].join("\n"), kb, true);
}

async function alwaysAdminView(ctx: Ctx): Promise<void> {
  const [id, handle] = await Promise.all([getAlwaysAdminId(), getAlwaysAdminHandle()]);
  const kb = new InlineKeyboard().text(id ? "✏️ Change" : "➕ Set @username or id", cb("adm", "alwaysset"));
  if (id) kb.text("🗑 Remove", cb("adm", "alwaysclr"));
  kb.row().text("◀️ Back", cb("adm", "m_sec"));
  await show(ctx, [
    "👑 <b>Permanent admin</b>",
    "",
    id
      ? `<b>${handle ? `@${escapeHtml(handle)}` : "id"} <code>${id}</code></b> is always logged in: /admin opens the panel straight away, no passcode, and 🚪 Logout / Logout All never touch it.`
      : "Not set. Every admin — including you — logs in with the passcode and can be logged out.",
    "",
    "Set it to your own Telegram @username (that account must have sent /start to the bot once) or your numeric id. Only one account can be permanent.",
    "",
    "⚠️ Whoever holds this account owns the shop. Keep 2FA on your Telegram account itself.",
  ].join("\n"), kb, true);
}

async function miniAppView(ctx: Ctx): Promise<void> {
  const cfg = await getMiniAppConfig();
  const url = miniAppUrl();
  const live = url ? await miniAppReachableUrl() : null;
  const kb = new InlineKeyboard()
    .add(sbtn(cfg.enabled ? "⏸ Turn off" : "▶️ Turn on", cb("adm", "miniappset", cfg.enabled ? "0" : "1"), cfg.enabled ? "danger" : "success")).row();
  if (live && cfg.enabled) kb.webApp("📱 Open Mini App", live).row();
  kb.text("◀️ Back", cb("adm", "m_content"));
  await show(ctx, [
    "📱 <b>Mini App (web shop)</b>",
    "",
    cfg.enabled
      ? "▶️ <b>On</b> — the home menu shows a 🛍 <b>Open Shop</b> button that opens the catalogue as a Telegram Mini App (grid, search, categories, stock badges). Buying hands back to the bot, so every payment method, coupon and wallet rule still applies."
      : "⏸ <b>Off</b> — the home menu shows the classic buttons only.",
    "",
    url
      ? `URL: <code>${escapeHtml(url)}</code>${live ? " — ✅ reachable" : " — ⚠️ <b>not answering right now</b> (is the API service running and reachable at PUBLIC_API_URL? The home-menu button stays hidden until it is; checked every minute)."}`
      : "⚠️ <b>PUBLIC_API_URL</b> on the server must be an <b>https://</b> address for Telegram to open the Mini App. Set it (e.g. your API domain) and restart; the button appears by itself.",
    "",
    "<i>You can also set the Mini App as the bot's menu button: @BotFather → your bot → Bot Settings → Menu Button → paste the URL.</i>",
  ].join("\n"), kb, true);
}

async function agentsView(ctx: Ctx): Promise<void> {
  const ids = await listAgents();
  const kb = new InlineKeyboard().text("➕ Add agent (Telegram id)", cb("adm", "agentadd")).row();
  for (const id of ids.slice(0, 20)) kb.text(`✖️ Remove ${id}`, cb("adm", "agentrm", id)).row();
  kb.text("◀️ Back", cb("adm", "m_sec"));
  await show(ctx, [
    "👥 <b>Support agents</b>",
    "",
    "Agents log in with the same passcode (/admin) but see only <b>Orders · Tickets · Replacements</b>. No wallets, no products, no payment settings.",
    "",
    ids.length ? `Current agents:\n${ids.map((i) => `• <code>${i}</code>`).join("\n")}` : "No agents yet.",
    "",
    "<i>Someone on BOT_ADMIN_IDS stays a full admin even if listed here. Agents use the same passcode — set BOT_ADMIN_IDS on the server so a removed agent cannot log in as owner, and rotate the passcode when one leaves.</i>",
  ].join("\n"), kb, true);
}

async function backupView(ctx: Ctx): Promise<void> {
  const c = await getBackupConfig();
  const kb = new InlineKeyboard()
    .add(sbtn("💾 Full backup — send it to me now", cb("adm", "backupfull"), "success")).row()
    .text("📨 Send JSON backup to the admin chat", cb("adm", "backupnow")).row()
    .text(c.daily ? "⛔ Daily backup OFF" : "✅ Daily backup ON", cb("adm", "backuptog")).row()
    .text("◀️ Back", cb("adm", "m_tools"));
  await show(ctx, [
    "💾 <b>Backup</b>",
    "",
    `Daily automatic backup: <b>${c.daily ? "ON ✅" : "OFF"}</b> (sent to the admin alert chat / admin ids).`,
    "",
    "<b>💾 Full backup</b>: every table and every row of the database (products, stock, users, wallets, orders, payments, suppliers, settings…) in one <code>.json.gz</code> file, sent right here. The web panel has the same button (Features → Shop &amp; backups).",
    "",
    "Secrets inside stay <b>encrypted</b> with ENCRYPTION_MASTER_KEY — back that key up separately, in a different place. Login secrets (seed, passcode, 2FA, provider API keys) are never included.",
  ].join("\n"), kb, true);
}

async function faqAdminView(ctx: Ctx): Promise<void> {
  const items = await listFaq();
  const kb = new InlineKeyboard().text("➕ Add question", cb("adm", "faqadd")).row();
  for (const i of items.slice(0, 20)) kb.text(`✖️ ${i.q.slice(0, 40)}`, cb("adm", "faqrm", i.id)).row();
  kb.text("◀️ Back", cb("adm", "m_content"));
  await show(ctx, [
    "❓ <b>FAQ / Quick answers</b>",
    "",
    "Shown under ❓ Help and offered before a customer opens a ticket — the matching answers come up from the words they type.",
    "",
    items.length ? items.map((i) => `• <b>${escapeHtml(i.q)}</b>`).join("\n") : "No questions yet.",
  ].join("\n"), kb, true);
}

/** Central callback dispatcher for the admin panel (ns === "adm"). */

const chLabel = (c: PriceChannel): string => c === "DIRECT" ? "🛒 Direct only" : c === "API" ? "🔌 API only" : "🛒🔌 Both";

async function manualDeliverView(ctx: Ctx, orderId: string): Promise<void> {
  const { orderNumber, items } = await listPendingManualItems(orderId);
  const kb = new InlineKeyboard();
  const inputLines: string[] = [];
  for (const it of items) {
    const vn = it.variantName.trim().toLowerCase() === "standard" ? "" : ` · ${it.variantName}`;
    if (it.inputLabel) {
      inputLines.push(`📧 <b>${escapeHtml(it.productName)}</b> — ${escapeHtml(it.inputLabel)}: ${it.input ? `<code>${escapeHtml(it.input)}</code>` : "<i>waiting for the customer</i>"}`);
      if (it.input) kb.add(sbtn(`✅ Mark done — ${it.productName.slice(0, 30)}`, cb("adm", "inpdone", it.id), "success")).row();
    }
    kb.text(`📤 Enter key — ${it.productName.slice(0, 32)}${vn}`, cb("adm", "dlv", it.id)).row();
    kb.text(`🤖 Auto-buy from supplier — ${it.productName.slice(0, 26)}`, cb("adm", "supbuy", it.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "orders"));
  const text = items.length
    ? `📦 <b>Manual delivery</b> — Order <b>${escapeHtml(orderNumber)}</b>\n\n${inputLines.length ? `${inputLines.join("\n")}\n\n` : ""}Tap an item to send its key/details to the customer${inputLines.length ? ", or ✅ Mark done once you've activated it" : ""}.`
    : `✅ Order <b>${escapeHtml(orderNumber)}</b> — nothing left to deliver.`;
  await show(ctx, text, kb, true);
}

async function customPriceView(ctx: Ctx, productId: string): Promise<void> {
  // Keep the product in session: "adm:cprm:<userId>~<channel>~<productId>" was
  // 65-67 bytes and cb() throws over 64, which killed this whole screen.
  ctx.session.admProductId = productId;
  const p = await getProductBriefById(productId);
  const rows = await listProductUserPrices(productId);
  const kb = new InlineKeyboard();
  kb.text("➕ Add custom price", cb("adm", "cpadd", productId)).row();
  for (const r of rows) {
    const sym = r.currency === "INR" ? "₹" : "$";
    kb.text(`✖️ ${r.label} · ${sym}${(r.amountMinor / 100).toFixed(2)} · ${chLabel(r.channel)}`, cb("adm", "cprm", `${r.userId}~${r.channel.slice(0, 1)}`)).row();
    kb.text(r.permanent ? "🔒 Permanent — tap for ⏳ until sold out" : "⏳ Until sold out — tap for 🔒 permanent", cb("adm", "cpperm", `${r.userId}~${r.channel.slice(0, 1)}`)).row();
  }
  kb.text("◀️ Back", cb("adm", "prod", productId));
  const lines = [
    `💲 <b>Custom pricing</b> — ${p ? escapeHtml(p.name) : "product"}`,
    "",
    rows.length ? "Set special prices for specific customers (direct, API, or both). Tap a row to remove it." : "No custom prices yet. Tap ➕ to add one.",
    "",
    "",
    "<i>⏳ prices end by themselves when the product sells out — the customer goes back to the public price. 🔒 prices stay until you remove them here.</i>",
  ];
  await show(ctx, lines.join("\n"), kb, true);
}

async function customPriceChannelPrompt(ctx: Ctx): Promise<void> {
  const kb = new InlineKeyboard()
    .text("🛒 Direct only", cb("adm", "cpset", "DIRECT")).row()
    .text("🔌 API only", cb("adm", "cpset", "API")).row()
    .text("🛒🔌 Both", cb("adm", "cpset", "BOTH")).row()
    .text("✖️ Cancel", cb("adm", "home"));
  await show(ctx, `Where should <b>${escapeHtml(ctx.session.priceUserLabel ?? "this customer")}</b>'s price of <b>${((ctx.session.priceAmountMinor ?? 0) / 100).toFixed(2)}</b> apply?`, kb, false);
}

/**
 * A description as the admin sent it: plain text + the rich version.
 *
 * Copying a description from another bot pastes it WITH its formatting (quote,
 * bold, premium emoji) — all of it is kept now, not just the emoji. And when the
 * paste arrives as raw markup TEXT (`<blockquote><tg-emoji …>`), it is cleaned
 * into real formatting instead of being stored and shown as literal tags.
 */
function descriptionFromMessage(ctx: Ctx, text: string): { description: string; descriptionHtml: string | null } {
  const ents = (ctx.message?.entities ?? []) as TgEntity[];
  const formatted = ents.some((e) => ["bold", "italic", "underline", "strikethrough", "spoiler", "code", "pre", "text_link", "custom_emoji", "blockquote", "expandable_blockquote"].includes(e.type));
  if (formatted) {
    const html = entitiesToTelegramHtml((ctx.message?.text ?? text).slice(0, 4000), ents);
    return { description: text.slice(0, 4000), descriptionHtml: html };
  }
  if (looksLikeTelegramHtml(text)) {
    // Cut the source, then clean it: cutting the HTML could split a tag.
    return { description: plainDescription(text).slice(0, 4000), descriptionHtml: sanitizeTelegramHtml(text.slice(0, 6000)) };
  }
  return { description: text.slice(0, 4000), descriptionHtml: null };
}

function hasCustomEmoji(ctx: Ctx): boolean {
  return ((ctx.message?.entities ?? []) as Array<{ type: string }>).some((e) => e.type === "custom_emoji");
}

/** Build HTML from an admin message, preserving premium custom emoji as <tg-emoji> tags. */
function composeBroadcastHtml(ctx: Ctx): string {
  const msg = ctx.message;
  const text = (msg?.text ?? "").slice(0, 3200);
  const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const ents = ((msg?.entities ?? []) as Array<{ type: string; offset: number; length: number; custom_emoji_id?: string }>)
    .filter((e) => e.type === "custom_emoji" && e.offset + e.length <= text.length)
    .sort((a, b) => a.offset - b.offset);
  if (ents.length === 0) return esc(text);
  let out = ""; let i = 0;
  for (const e of ents) {
    out += esc(text.slice(i, e.offset));
    const emo = text.slice(e.offset, e.offset + e.length);
    out += e.custom_emoji_id ? `<tg-emoji emoji-id="${e.custom_emoji_id}">${esc(emo)}</tg-emoji>` : esc(emo);
    i = e.offset + e.length;
  }
  out += esc(text.slice(i));
  return out;
}

async function broadcastProductPicker(ctx: Ctx): Promise<void> {
  const prods = await listProductsBrief(50);
  const kb = new InlineKeyboard();
  for (const p of prods) kb.text(`${p.iconEmoji ? `${p.iconEmoji} ` : ""}${p.name.slice(0, 40)}`, cb("adm", "bcpick", p.id)).row();
  kb.text("📨 Send without product", cb("adm", "bcsend")).row();
  kb.text("✖️ Cancel", cb("adm", "home"));
  await show(ctx, "📦 Pick a product to attach a ⚡ Buy button:", kb, true);
}

async function finishBroadcast(ctx: Ctx): Promise<void> {
  if (ctx.session.awaiting === "admin_bc_photo") ctx.session.awaiting = null;
  const body = ctx.session.bcBody ?? "";
  if (!body.trim()) { await ctx.reply("Nothing to send — start again from 📢 Broadcast."); return sendPanel(ctx, false); }
  const photo = ctx.session.bcPhoto;
  // A photo send puts the text in the caption, and Telegram caps captions at
  // 1024 characters. Sending anyway would fail for every single recipient, so
  // stop here and let the operator choose rather than silently dropping either.
  if (photo && body.length > 1024) {
    await ctx.reply(
      `⚠️ Not sent. With a photo the text becomes a caption, and Telegram allows 1024 characters — yours is ${body.length}.\n\nShorten the text, or remove the photo to send it as a normal message.`,
      { reply_markup: new InlineKeyboard().text("🗑 Remove photo and send", cb("adm", "bcnophoto")).row().text("✖️ Cancel", cb("adm", "home")) },
    );
    return;
  }
  const res = await sendBroadcast({
    title: "",
    body,
    bodyIsHtml: true,
    segment: "all",
    // A Telegram file_id is accepted wherever sendPhoto takes a photo, so the
    // existing imageUrl -> opts.photo -> worker sendPhoto path carries it as-is.
    imageUrl: photo,
    buttonText: ctx.session.bcBtnText,
    buttonUrl: ctx.session.bcBtnUrl,
    createdById: "bot-admin",
  });
  ctx.session.bcBody = ctx.session.bcBtnText = ctx.session.bcBtnUrl = undefined;
  ctx.session.bcPhoto = undefined;
  const kind = !photo ? "" : photo.startsWith("video:") ? " (with video)" : photo.startsWith("animation:") ? " (with GIF)" : " (with photo)";
  await ctx.reply(`📢 Broadcast${kind} queued to ${res.targets} users.${res.targets ? "" : " (no eligible users yet)"}`);
  return sendPanel(ctx, false);
}

// Every key in BUTTON_LABEL_KEYS needs a default here: the rename screen falls
// back to this map, and "categories" was missing, so that row rendered as the
// literal "✏️ undefined" until someone gave it a custom label.
const BTN_LABEL_DEFAULTS: Record<string, string> = {
  shop: "🛍 Shop Now", categories: "🗂 Shop by Category", orders: "📦 My Orders", wallet: "💰 Wallet", support: "🎫 Help & Support",
  account: "👤 My Account", referral: "👥 Referral", currency: "💱 Currency", language: "🌐 Language", developer: "🧑‍💻 Developer API",
};

async function renameButtonsView(ctx: Ctx): Promise<void> {
  const cfg = await getButtonConfig();
  const kb = new InlineKeyboard();
  for (const k of BUTTON_LABEL_KEYS) {
    const cur = cfg[k]?.label ?? BTN_LABEL_DEFAULTS[k];
    const ic = cfg[k]?.icon ? " 🎨" : "";
    kb.text(`✏️ ${cur}${ic}`, cb("adm", "btnedit", k)).row();
  }
  kb.text("◀️ Back", cb("adm", "home"));
  await show(ctx, "🔤 <b>Rename menu buttons</b>\nTap a button, then send the new label. Include a <b>premium emoji</b> and it becomes the button's icon 🎨. Send <code>reset</code> to restore the default.", kb, true);
}

async function salesView(ctx: Ctx): Promise<void> {
  const d = await getSalesDashboard();
  const money = (rec: Record<string, number>): string => {
    const parts = Object.entries(rec).map(([c, v]) => fmt(v, c));
    return parts.length ? parts.join(" · ") : "—";
  };
  const top = d.topProducts.length
    ? d.topProducts.map((p, i) => `${i + 1}. ${escapeHtml(p.name)} — ${p.qty}×`).join("\n")
    : "No sales yet.";
  const text = [
    "📈 <b>Sales Dashboard</b>",
    "",
    `💵 <b>Revenue today:</b> ${money(d.revenueTodayMinor)}`,
    `📅 <b>Revenue (7 days):</b> ${money(d.revenue7dMinor)}`,
    `🧾 Orders — today: <b>${d.ordersToday}</b> · 7d: <b>${d.orders7d}</b>`,
    "",
    "🔥 <b>Top products (30 days)</b>",
    top,
    "",
    `👥 Buyers: <b>${d.buyers}</b> · Repeat: <b>${d.repeatBuyers}</b> (<b>${d.repeatRatePct}%</b>)`,
  ].join("\n");
  await show(ctx, text, new InlineKeyboard().text("↻ Refresh", cb("adm", "sales")).text("◀️ Back", cb("adm", "home")), true);
}

async function replaceItemsView(ctx: Ctx, orderId: string): Promise<void> {
  const o = await getAdminOrder(orderId);
  if (!o) { await orderView(ctx, orderId); return; }
  const kb = new InlineKeyboard();
  const auto = o.items.filter((i) => i.type === "LICENSE_KEY" || i.type === "DIGITAL_ACCOUNT");
  for (const i of auto) {
    kb.text(`🔄 ${i.name.slice(0, 34)}${i.variant.trim().toLowerCase() === "standard" ? "" : ` · ${i.variant.slice(0, 16)}`}`, cb("adm", "repl", i.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "ord", orderId));
  await show(ctx, auto.length ? `🔄 <b>Replace an item</b> — order <b>${escapeHtml(o.orderNumber)}</b>\nTap the item to deliver a fresh one from stock.` : "No auto-delivery items to replace on this order.", kb, true);
}

async function refRatesView(ctx: Ctx): Promise<void> {
  const c = await getReferralConfig();
  const kb = new InlineKeyboard()
    .text(`✏️ First purchase: ${c.firstPct}%`, cb("adm", "refset", "first")).row()
    .text(`✏️ Repeat purchase: ${c.repeatPct}%`, cb("adm", "refset", "repeat")).row()
    .text(`⏳ Repeat commission for: ${c.commissionMonths > 0 ? `${c.commissionMonths} month${c.commissionMonths === 1 ? "" : "s"}` : "lifetime"}`, cb("adm", "refmonths")).row()
    .text("🏆 Milestone cashback dashboard", cb("adm", "refmile")).row()
    .text("◀️ Back", cb("adm", "home"));
  await show(ctx, [
    "🎁 <b>Referral rewards</b>",
    "",
    `Referrers earn a % of each referred order (credited to their wallet after a ${c.holdHours}h hold; customers can also tap 💰 Transfer to wallet once the hold has passed).`,
    `• First purchase: <b>${c.firstPct}%</b>`,
    `• Every purchase after: <b>${c.repeatPct}%</b> — ${c.commissionMonths > 0 ? `for <b>${c.commissionMonths} months</b> after the friend's first purchase` : "<b>for life</b>"}`,
    "",
    "Tap a rate to change it. The customer screen and the 🎯 Campaign post read these live.",
  ].join("\n"), kb, true);
}

async function campaignsView(ctx: Ctx, target: "c" | "g" = "c"): Promise<void> {
  const list = await campaignTemplates();
  const kb = new InlineKeyboard()
    .text(target === "c" ? "📨 Sending to: 👥 all customers" : "📨 Sending to: 📢 groups/channels", cb("adm", "camp", target === "c" ? "g" : "c")).row();
  for (const t of list) {
    if (t.unavailable) { kb.text(`🚫 ${t.label}`, cb("adm", "campwhy", t.key)).row(); continue; }
    kb.text(`👁 ${t.label}`, cb("adm", "campprev", t.key, target)).add(sbtn("📣 Send", cb("adm", "campsend", t.key, target), "success")).row();
  }
  kb.text("◀️ Back", cb("adm", "m_mkt"));
  await show(ctx, [
    "🎯 <b>Campaign posts</b>",
    "",
    "Ready-made announcements for the shop's own features — referral programme, milestone cashback, wallet top-up, gifts, combo deal, deals, spin, VIP tiers, renewals, Mini App, support.",
    "",
    "Each one fills itself from your <b>current settings</b> (today's %, today's ladder) and carries a button that opens the right screen in the bot.",
    "",
    "👁 = preview first · 📣 = send right now · tap the first row to switch between all customers and your registered groups/channels.",
  ].join("\n"), kb, true);
}

async function refMilestoneView(ctx: Ctx): Promise<void> {
  const d = await milestoneDashboard();
  const c = d.cfg;
  const kb = new InlineKeyboard()
    .add(sbtn(c.enabled ? "⏸ Turn off" : "▶️ Turn on", cb("adm", "refmileon", c.enabled ? "0" : "1"), c.enabled ? "danger" : "success"))
    .text(c.mode === "purchased" ? "🛍 Counting: buyers" : "👥 Counting: invites", cb("adm", "refmilemode")).row()
    .text("➕ Add milestone", cb("adm", "refmileadd"))
    .text(c.repeatLast ? "🔁 Repeat last: on" : "🔁 Repeat last: off", cb("adm", "refmilerep")).row();
  for (const t of c.tiers) kb.text(`✖️ ${t.count} friends → $${t.rewardUsd.toFixed(2)}`, cb("adm", "refmilerm", String(t.count))).row();
  kb.text("▶️ Pay due milestones now", cb("adm", "refmilerun")).row()
    .text("🔄 Restart counting from today", cb("adm", "refmilereset")).row()
    .text("◀️ Back", cb("adm", "refrates"));
  const what = c.mode === "purchased" ? "friends who made a purchase" : "friends who started the bot";
  const lines = [
    "🏆 <b>Referral milestones</b>",
    "",
    c.enabled ? `▶️ <b>On</b> — counting <b>${what}</b> who joined since <b>${new Date(c.startedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</b> (new referrals only — nothing is paid for older ones).` : "⏸ <b>Off</b> — the ladder is hidden from customers and nothing is paid.",
    "",
    c.tiers.length
      ? `<b>Ladder</b>\n${c.tiers.map((t) => `• <b>${t.count}</b> ${c.mode === "purchased" ? "buyers" : "invites"} → <b>$${t.rewardUsd.toFixed(2)}</b> cashback`).join("\n")}${c.repeatLast ? `\n• then $${c.tiers[c.tiers.length - 1]!.rewardUsd.toFixed(2)} again every further ${c.tiers[c.tiers.length - 1]!.count}` : ""}`
      : "<b>Ladder</b>: empty — tap ➕ Add milestone and send e.g. <code>10 0.5</code> (10 friends → $0.50).",
    "",
    `💵 Paid so far: <b>$${d.paidUsd.toFixed(2)}</b> across <b>${d.payouts}</b> payouts · 🎯 Referrers at/above first tier: <b>${d.eligibleReferrers}</b>`,
  ];
  if (d.top.length) {
    lines.push("", "<b>Top referrers</b>");
    for (const u of d.top) lines.push(`• ${u.handle ? `@${escapeHtml(u.handle)}` : escapeHtml(u.firstName ?? u.userId.slice(-6))} — ${u.purchased} bought / ${u.invited} invited`);
  }
  lines.push("", "<i>Paid on top of the % rewards, once per milestone, in the customer's wallet currency at the live rate. Default: every 10 NEW friends invited → $0.50, again for every further 10 (only accounts still active count; ban a fake and it drops out). Switch to \"buyers\" if people farm invites. Runs every 5 minutes; also editable in the web portal → Store Features.</i>");
  await show(ctx, lines.join("\n"), kb, true);
}

const EMOJI_NAME_HINTS = "wallet, cart, vip, diamond, fire, gift, rocket, star, bolt, shop, money, chart, home, support · crypto buttons: crypto, deposit, usdt, bnb, tron, polygon, ton, sol, ltc (or a network code like usdttrc20)";

const FIX_PAGE = 10;

/** 🎯 Every icon the bot uses, with its current premium emoji, one tap to change. */
async function emojiFixView(ctx: Ctx, page: number): Promise<void> {
  const { map } = await premiumGlyphMap().catch(() => ({ map: new Map<string, string>() }));
  const pages = Math.max(1, Math.ceil(BOT_UI_GLYPHS.length / FIX_PAGE));
  const p = Math.min(Math.max(0, page), pages - 1);
  const slice = BOT_UI_GLYPHS.slice(p * FIX_PAGE, (p + 1) * FIX_PAGE);
  const kb = new InlineKeyboard();
  slice.forEach((g, i) => {
    const idx = p * FIX_PAGE + i;
    kb.text(`${g} ${UI_GLYPH_LABELS[g] ?? ""}`.trim(), cb("adm", "emojiset", String(idx)));
    if (i % 2 === 1) kb.row();
  });
  kb.row();
  if (p > 0) kb.text("◀️ Prev", cb("adm", "emojifix", String(p - 1)));
  if (p < pages - 1) kb.text("Next ▶️", cb("adm", "emojifix", String(p + 1)));
  kb.row().text("🎨 Custom emoji", cb("adm", "emoji"));
  const lines = slice.map((g) => {
    const id = map.get(g.replace(/\uFE0F/g, ""));
    // The glyph itself is shown through the premium layer, so it already
    // displays the icon in use; the tag says whether it is premium at all.
    return `${id ? `<tg-emoji emoji-id="${id}">${g}</tg-emoji>` : g}  <b>${escapeHtml(UI_GLYPH_LABELS[g] ?? g)}</b> — ${id ? "premium" : "plain"}`;
  });
  await show(ctx, [
    `🎯 <b>Fix icons</b> · page ${p + 1}/${pages}`,
    "",
    "Each line shows the icon customers see now. Tap one to change it — then send the premium emoji you want (e.g. search <b>money</b> in your emoji keyboard for 💰).",
    "",
    ...lines,
  ].join("\n"), kb, true);
}

/** ✏️ Button names: the admin's renames, applied to every inline button. */
async function uiLabelsView(ctx: Ctx): Promise<void> {
  const labels = await getUiLabels();
  const entries = Object.entries(labels);
  const kb = new InlineKeyboard();
  kb.add(sbtn("➕ Rename a button", cb("adm", "uilabeladd"), "success")).row();
  entries.slice(0, 30).forEach(([from], i) => { kb.text(`↩️ ${from.slice(0, 40)}`, cb("adm", "uilabelrm", String(i))).row(); });
  kb.text("◀️ Back", cb("adm", "emoji"));
  await show(ctx, [
    "✏️ <b>Button names</b>",
    "",
    "Give any button in the bot your own name — Back, Next, Search, Buy now, menu buttons, pop-up buttons, all of them. The change shows everywhere that button appears.",
    "",
    entries.length ? entries.map(([a, b]) => `• ${escapeHtml(a)} → <b>${escapeHtml(b)}</b>`).join("\n") : "<i>No renames yet.</i>",
    "",
    "<i>Tap a ↩️ row to give that button its original name back. Icons: 🎯 Fix icons sets the premium emoji for each.</i>",
  ].join("\n"), kb, true);
}

async function emojiRegistryView(ctx: Ctx): Promise<void> {
  const [reg, auto, glyphs] = await Promise.all([getCustomEmojiRegistry(), getAutoEmojiConfig(), premiumGlyphMap().catch(() => ({ map: new Map<string, string>() }))]);
  const names = Object.keys(reg);
  const kb = new InlineKeyboard()
    .add(sbtn(auto.enabled ? "✨ Premium everywhere: ON" : "✨ Premium everywhere: OFF", cb("adm", "emojiauto", auto.enabled ? "0" : "1"), auto.enabled ? "success" : "danger")).row()
    .add(sbtn("🎯 Fix icons one by one (pick the right emoji)", cb("adm", "emojifix", "0"), "success")).row()
    .add(sbtn("✏️ Rename any button", cb("adm", "uilabels"), "primary")).row()
    .add(sbtn("🧹 Remove auto-added emoji (packs / bulk / products)", cb("adm", "emojiclean"), "danger")).row()
    .text(auto.learn ? "🧠 ALL emoji from my products (incl. app logos): ON" : "🧠 ALL emoji from my products (incl. app logos): OFF", cb("adm", "emojilearn", auto.learn ? "0" : "1")).row()
    .add(sbtn("📦 Import a premium emoji pack (1 link)", cb("adm", "emojipack"), "primary")).row()
    .add(sbtn("📥 Bulk add (send many at once)", cb("adm", "emojibulk"), "primary")).row()
    .text("➕ Add one (with a name)", cb("adm", "emojiadd")).row();
  for (const n of names.slice(0, 20)) kb.text(`✖️ ${n}`, cb("adm", "emojirm", n)).row();
  kb.text("◀️ Back", cb("adm", "home"));
  const covered = BOT_UI_GLYPHS.filter((g) => glyphs.map.has(g.replace(/\uFE0F/g, "")));
  const missing = BOT_UI_GLYPHS.filter((g) => !glyphs.map.has(g.replace(/\uFE0F/g, "")));
  const userNames = names.filter((n) => !n.startsWith("auto_") && !n.startsWith("pack_"));
  const preview = userNames.length
    ? userNames.slice(0, 30).map((n) => `• <b>${escapeHtml(n)}</b>: <tg-emoji emoji-id="${reg[n]!.id}">${reg[n]!.glyph}</tg-emoji>`).join("\n")
    : "";
  await show(ctx, [
    "🎨 <b>Custom emoji</b>",
    "",
    auto.enabled
      ? `✨ <b>Premium everywhere is ON</b> — every page, button, broadcast and delivery swaps a plain emoji for your premium one automatically. <b>${glyphs.map.size}</b> emoji are premium right now${auto.learn ? " (yours below + every one used in your product names/descriptions)" : " (yours below + generic ones like ✅ ⭐ 💰 🔥 that your products reuse — never app logos)"}.`
      : "✨ Premium everywhere is OFF — only the named spots below use premium emoji.",
    "",
    `🧩 <b>Bot buttons & screens covered: ${covered.length}/${BOT_UI_GLYPHS.length}</b>${missing.length ? `\nStill plain: ${missing.join(" ")}` : " — everything is premium ✅"}`,
    "",
    "🎯 <b>Fix icons</b>: see every icon the bot uses (💰 money, 🛒 cart, ▶️ next…) and pick exactly the premium emoji you want for each — or keep it plain. Your picks always win.",
    "🧹 <b>Wrong app logos on buttons?</b> They come from packs/bulk pastes/product descriptions whose emoji stand in for app icons. Tap 🧹 to clear them all, then use 🎯.",
    "📦 <b>Import a pack</b>: use an <b>icon/emoji pack</b>, not an app-logo pack — every emoji in it is applied to buttons and screens at once.",
    "📥 <b>Bulk add</b>: or send one message with many premium emoji (e.g. 🔥✅💰🛒⚡🎁).",
    `➕ <b>Add one</b> with a name to theme a specific spot: <i>${EMOJI_NAME_HINTS}</i>`,
    "",
    preview,
    "",
    "<i>Premium emoji show only if the bot owner's account has Telegram Premium; otherwise Telegram shows the normal emoji — nothing breaks.</i>",
  ].join("\n"), kb, true);
}

/**
 * Slow vendor work (probe, sync, docs) runs OUTSIDE the update handler.
 * Running it inline held this admin's whole update queue for minutes — every
 * other tap waited behind it and the bot looked frozen. One status message
 * shows a live timer and is replaced by the result.
 */
function inBackground(ctx: Ctx, title: string, work: () => Promise<{ text: string; kb?: InlineKeyboard }>): void {
  const chatId = ctx.chat?.id;
  if (!chatId) return;
  void (async () => {
    const started = Date.now();
    const m = await ctx.api.sendMessage(chatId, `⏳ ${title}\n<i>Running in the background — you can keep using the bot.</i>`, { parse_mode: "HTML" }).catch(() => undefined);
    const timer = m ? setInterval(() => {
      const secs = Math.round((Date.now() - started) / 1000);
      void ctx.api.editMessageText(chatId, m.message_id, `⏳ ${title} · ${secs}s\n<i>Running in the background — you can keep using the bot.</i>`, { parse_mode: "HTML" }).catch(() => undefined);
    }, 7000) : undefined;
    let out: { text: string; kb?: InlineKeyboard };
    try { out = await work(); } catch (e) { out = { text: `❌ ${escapeHtml(String(e instanceof Error ? e.message : e).slice(0, 300))}` }; }
    if (timer) clearInterval(timer);
    const text = capTelegramHtml(out.text, 4000);
    const opts = { parse_mode: "HTML" as const, ...(out.kb ? { reply_markup: out.kb } : {}) };
    if (m && await ctx.api.editMessageText(chatId, m.message_id, text, opts).then(() => true).catch(() => false)) return;
    await ctx.api.sendMessage(chatId, text, opts).catch(() => ctx.api.sendMessage(chatId, text.replace(/<[^>]+>/g, "")).catch(() => undefined));
  })();
}

/** Buttons offered after a vendor check fails. */
const supFixKb = (id: string): InlineKeyboard => new InlineKeyboard()
  .text("🔍 Diagnose", cb("adm", "supdiag", id)).text("🔎 Auto-find docs", cb("adm", "supauto", id)).row()
  .text("📄 Paste API docs", cb("adm", "supdocs", id)).row()
  .text("◀️ Suppliers", cb("adm", "sups"));

async function suppliersView(ctx: Ctx): Promise<void> {
  const sups = await listSuppliers();
  const kb = new InlineKeyboard().add(sbtn("➕ Add supplier", cb("adm", "supadd"), "success")).row();
  for (const su of sups) {
    kb.text(`🔄 Sync`, cb("adm", "supsync", su.id)).text("📂 Products (bulk)", cb("adm", "supprods", su.id)).text("🗑", cb("adm", "suprm", su.id)).row();
    kb.text(`🧪 Test connection — ${su.name.slice(0, 18)}`, cb("adm", "suptest", su.id)).row();
    kb.text(`📄 Read API docs — ${su.name.slice(0, 18)}`, cb("adm", "supdocs", su.id)).row();
    kb.add(sbtn(`🔎 Auto-find docs — ${su.name.slice(0, 14)}`, cb("adm", "supauto", su.id), "success")).row();
  }
  kb.text("◀️ Back", cb("adm", "home"));
  const lines = [
    "🏭 <b>Suppliers</b>",
    "",
    "Connect an external supplier API — sync their catalog into your shop with your markup; buyers pay your price and the key is bought from the supplier and delivered automatically.",
    "",
    "🔄 Sync imports <b>everything</b> they offer. New items arrive <b>hidden</b> by default, so a big vendor can't flood your shop — open 📂 <b>Products (bulk)</b> to tick what goes on sale.",
    "",
  ];
  if (sups.length === 0) lines.push("No suppliers yet. Tap ➕ Add supplier.");
  for (const su of sups) lines.push(`• <b>${escapeHtml(su.name)}</b> — +${Math.round(su.markupBp / 100)}% markup ${su.active ? "🟢" : "⚪️"}\n  <code>${escapeHtml(su.baseUrl)}</code>`);
  await show(ctx, lines.join("\n"), kb, true);
}

async function usersMenuView(ctx: Ctx): Promise<void> {
  const pending = await countPendingResellerApplications().catch(() => 0);
  const kb = new InlineKeyboard()
    .add(sbtn(`🏪 Reseller sign-ups${pending ? ` (${pending} waiting)` : ""}`, cb("adm", "rsapps"), pending ? "danger" : "success")).row()
    .add(sbtn("📋 View Users", cb("adm", "uview"), "primary")).row()
    .add(sbtn("💰 Wallets & BNPL", cb("adm", "ufund"), "success")).row()
    .add(sbtn("🏆 Loyalty Tiers", cb("adm", "loy"), "primary"), sbtn("🎁 Gifts", cb("adm", "gifts"), "primary")).row()
    .add(sbtn("🎡 Spin & Win", cb("adm", "spncfg"), "primary")).row()
    .add(sbtn("🔎 Customer Lookup", cb("adm", "ulook"), "primary")).row()
    .text("◀️ Back", cb("adm", "home"));
  await show(ctx, "👥 <b>Users Management</b>\n<i>View, look up, credit/debit or ban customers</i>", kb, true);
}

/** 🏪 Website reseller sign-ups: pending applications, invite links, and the rules. */
async function resellerAppsView(ctx: Ctx, which: "PENDING" | "APPROVED" | "REJECTED" = "PENDING"): Promise<void> {
  const [apps, gate, invites] = await Promise.all([listResellerApplications(which, 8), getResellerGate(), listResellerInvites(5)]);
  const kb = new InlineKeyboard();
  for (const a of apps) {
    if (which === "PENDING") kb.add(sbtn(`✅ ${a.name.slice(0, 22)}`, cb("adm", "rsok", a.id), "success"), sbtn("❌", cb("adm", "rsno", a.id), "danger")).row();
    else if (which === "APPROVED") kb.text(`🚫 Withdraw: ${a.name.slice(0, 26)}`, cb("adm", "rswd", a.id)).row();
  }
  kb.text(`${which === "PENDING" ? "• " : ""}⏳ Pending`, cb("adm", "rsapps", "P")).text(`${which === "APPROVED" ? "• " : ""}✅ Approved`, cb("adm", "rsapps", "A")).text(`${which === "REJECTED" ? "• " : ""}❌ Rejected`, cb("adm", "rsapps", "R")).row();
  kb.add(sbtn("🔗 New invite link (1 use)", cb("adm", "rsinv", "1"), "primary"), sbtn("🔗 10 uses · 30 days", cb("adm", "rsinv", "10"), "primary")).row();
  for (const i of invites) kb.text(`🗑 ${i.code} (${i.uses}/${i.maxUses})`, cb("adm", "rsinvx", i.id)).row();
  kb.text(gate.required ? "🔒 Approval needed: ON" : "🔓 Approval needed: OFF", cb("adm", "rsgate", "r")).text(gate.grandfather ? "👥 Past buyers auto-OK: ON" : "👥 Past buyers auto-OK: OFF", cb("adm", "rsgate", "g")).row();
  kb.text("◀️ Back", cb("adm", "m_users"));
  const L: string[] = [
    "🏪 <b>Reseller sign-ups</b> (website)",
    "",
    gate.required
      ? "On the reseller website, buying, top-ups and API keys need an <b>approved</b> reseller. People apply with a short form; approve or reject here (or in the web admin panel)."
      : "⚠️ Approval is <b>OFF</b> — anyone who logs in can buy on the website.",
    gate.grandfather ? "Customers who already ordered are approved automatically." : "Everyone must apply, including past customers.",
    "",
    `<b>${which === "PENDING" ? "Waiting" : which === "APPROVED" ? "Approved" : "Rejected"}:</b> ${apps.length ? "" : "none"}`,
  ];
  for (const a of apps) {
    L.push(`• <b>${escapeHtml(a.name)}</b>${a.business ? ` — ${escapeHtml(a.business)}` : ""}\n  🛒 ${escapeHtml(a.channels)}${a.links ? `\n  🌐 ${escapeHtml(a.links.slice(0, 120))}` : ""}${a.volume ? `\n  📈 ${escapeHtml(a.volume)}` : ""}${a.country ? ` · 🌍 ${escapeHtml(a.country)}` : ""}${a.contact ? `\n  📞 ${escapeHtml(a.contact)}` : ""}${a.inviteCode ? `\n  🎟 invite ${escapeHtml(a.inviteCode)}` : ""}${a.note ? `\n  📝 ${escapeHtml(a.note)}` : ""}`);
  }
  if (invites.length) {
    L.push("", "🔗 <b>Invite links</b> (approve instantly):");
    for (const i of invites) {
      const url = resellerInviteUrl(i.code);
      L.push(`• <code>${escapeHtml(url ?? i.code)}</code> — ${i.uses}/${i.maxUses} used${i.expiresAt ? `, until ${i.expiresAt.toISOString().slice(0, 10)}` : ""}`);
    }
  }
  await show(ctx, L.join("\n"), kb, true);
}

async function usersListView(ctx: Ctx): Promise<void> {
  const users = await listRecentUsers(12);
  const kb = new InlineKeyboard();
  for (const u of users) {
    kb.text(`${u.status === "BANNED" ? "🚫 " : ""}${u.label} · 🆔${u.telegramId || "?"} · ${(u.balanceMinor / 100).toFixed(2)} ${u.currency} · ${u.orders}🧾`, cb("adm", "uinfo", u.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "m_users"));
  await show(ctx, users.length ? "📋 <b>Recent users</b>\nTap one to manage." : "No users yet.", kb, true);
}

/** One customer's whole order history — every order opens with its delivered items. */
async function userOrdersView(ctx: Ctx, userId: string, page: number): Promise<void> {
  const u = await getUserById(userId);
  const res = await listUserOrders(userId, page, 8);
  const kb = new InlineKeyboard();
  for (const o of res.items) {
    const when = o.createdAt.toISOString().slice(0, 10);
    kb.text(`${ORDER_STATUS_ICON[o.status] ?? "•"} ${orderItemLabel(o, 20)} · ${viaIcon(o.paidVia)} ${fmt(o.valueMinor, o.currency)} · ${when}`, cb("adm", "ord", o.id)).row();
  }
  if (res.pages > 1) {
    const row: Array<[string, string]> = [];
    if (res.page > 1) row.push(["◀️ Prev", cb("adm", "uord", `${userId}~${res.page - 1}`)]);
    row.push([`${res.page}/${res.pages}`, cb("adm", "uord", `${userId}~${res.page}`)]);
    if (res.page < res.pages) row.push(["Next ▶️", cb("adm", "uord", `${userId}~${res.page + 1}`)]);
    for (const [label, data] of row) kb.text(label, data);
    kb.row();
  }
  kb.text("◀️ Back", cb("adm", "uinfo", userId));
  const lines = res.total === 0
    ? [`📦 <b>${escapeHtml(u?.label ?? "Customer")}</b> has no orders yet.`]
    : [
        `📦 <b>${escapeHtml(u?.label ?? "Customer")}</b> — ${res.total} order(s)`,
        "",
        ...res.items.map((o) => `📦 <b>${escapeHtml(orderItemLabel(o, 32))}</b> — ${fmt(o.valueMinor, o.currency)} ${o.paidVia}\n   🧾 <code>${escapeHtml(o.orderNumber)}</code> · ${o.status}`),
        "",
        "<i>Tap an order to see exactly what was delivered.</i>",
      ];
  await show(ctx, lines.join("\n"), kb, true);
}

async function userDetailView(ctx: Ctx, userId: string): Promise<void> {
  const u = await getUserById(userId);
  if (!u) { await ctx.reply("User not found."); return usersMenuView(ctx); }
  const kb = new InlineKeyboard()
    .add(sbtn("➕ Add Balance", cb("adm", "uadd", u.id), "success"), sbtn("➖ Deduct", cb("adm", "udeduct", u.id), "danger")).row()
    .add(sbtn("🧾 Wallet history", cb("adm", "uhist", u.id), "primary")).row()
    .add(sbtn(`📦 Order history (${u.orders})`, cb("adm", "uord", u.id), "primary")).row()
    .add(sbtn("🕒 Set BNPL limit", cb("adm", "ubnpl", u.id), "primary"), sbtn("🔒 Close BNPL", cb("adm", "ubnplclose", u.id), "danger")).row()
    .add(sbtn("➕ Add limit", cb("adm", "ubnpladd", u.id), "success"), sbtn("➖ Deduct limit", cb("adm", "ubnpldeduct", u.id), "danger")).row()
    .add(sbtn("💵 Mark BNPL paid", cb("adm", "ubnplpaid", u.id), "success")).row()
    .add(u.status === "BANNED" ? sbtn("✅ Unban User", cb("adm", "uunban", u.id), "success") : sbtn("🚫 Ban User", cb("adm", "uban", u.id), "danger")).row()
    .text("◀️ Back", cb("adm", "ufund"));
  await show(ctx, [
    `👤 <b>${escapeHtml(u.label)}</b>`,
    `🆔 ID: <code>${u.telegramId || "—"}</code>`,
    `Status: <b>${u.status}</b>`,
    `Wallet: <b>${(u.balanceMinor / 100).toFixed(2)} ${u.currency}</b>`,
    `Orders: <b>${u.orders}</b>`,
    ...(await (async () => {
      const b = await getBnplStatus(u.id).catch(() => null);
      if (!b) return [] as string[];
      // Shown even at zero, so an admin tapping ➕/➖ can see the limit move.
      if (b.limitMinor === 0 && b.outstandingMinor === 0) return ["🕒 BNPL limit: <b>none</b>"];
      return [
        `🕒 BNPL limit: <b>${(b.limitMinor / 100).toFixed(2)}</b> · owed: <b>${(b.outstandingMinor / 100).toFixed(2)}</b> · available: <b>${(b.availableMinor / 100).toFixed(2)}</b>`,
      ];
    })()),
  ].join("\n"), kb, true);
}

async function logsMenuView(ctx: Ctx): Promise<void> {
  const c = await logCounts();
  const kb = new InlineKeyboard()
    .add(sbtn(`❌ Errors (${c.error})`, cb("adm", "logv", "error"), c.error > 0 ? "danger" : "primary")).row()
    .add(sbtn(`💰 Wallet & payments (${c.wallet})`, cb("adm", "logv", "wallet"), c.wallet > 0 ? "danger" : "primary")).row()
    .add(sbtn(`🏭 Supplier (${c.supplier})`, cb("adm", "logv", "supplier"), "primary")).row()
    .text("◀️ Back", cb("adm", "m_sec"));
  await show(ctx, [
    "🩺 <b>Logs &amp; Errors</b>",
    "",
    "Recent problems recorded by the bot, worker and API — newest first.",
    c.error + c.wallet + c.supplier === 0 ? "\n✅ Nothing logged. All clear." : "",
  ].filter(Boolean).join("\n"), kb, true);
}

async function logsView(ctx: Ctx, channel: string): Promise<void> {
  const ch = (["error", "wallet", "payment", "supplier"].includes(channel) ? channel : "error") as LogChannel;
  const rows = await readLogs(ch, 12);
  const icon = (l: string) => (l === "error" ? "❌" : l === "warn" ? "⚠️" : "ℹ️");
  const lines = [`🩺 <b>${ch === "wallet" ? "Wallet &amp; payments" : ch === "supplier" ? "Supplier" : "Errors"}</b> — last ${rows.length}`, ""];
  if (rows.length === 0) lines.push("✅ Nothing logged here.");
  for (const r of rows) {
    const when = r.at.slice(5, 16).replace("T", " ");
    const meta = r.meta
      ? Object.entries(r.meta).filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => `${k}=${v}`).join(" ")
      : "";
    lines.push(`${icon(r.level)} <b>${when}</b> · <code>${escapeHtml(r.where)}</code>`);
    lines.push(`   ${escapeHtml(r.message)}`);
    if (meta) lines.push(`   <i>${escapeHtml(meta.slice(0, 200))}</i>`);
  }
  const kb = new InlineKeyboard()
    .add(sbtn("🔄 Refresh", cb("adm", "logv", ch), "primary"), sbtn("🧹 Clear", cb("adm", "logclr", ch), "danger")).row()
    .text("◀️ Back", cb("adm", "logs"));
  await show(ctx, lines.join("\n").slice(0, 3900), kb, true);
}

async function fundedUsersView(ctx: Ctx): Promise<void> {
  const rows = await listFundedUsers(25);
  const kb = new InlineKeyboard();
  for (const u of rows) {
    const bits = [`${(u.balanceMinor / 100).toFixed(2)} ${u.currency}`];
    if (u.bnplOwedMinor > 0) bits.push(`🕒 owes ${(u.bnplOwedMinor / 100).toFixed(2)}`);
    else if (u.bnplLimitMinor > 0) bits.push(`🕒 limit ${(u.bnplLimitMinor / 100).toFixed(2)}`);
    kb.text(`${u.status === "BANNED" ? "🚫 " : "💰 "}${u.label} · ${bits.join(" · ")}`, cb("adm", "uinfo", u.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "m_users"));
  const totalBal = rows.reduce((n, r) => n + r.balanceMinor, 0) / 100;
  const totalOwed = rows.reduce((n, r) => n + r.bnplOwedMinor, 0) / 100;
  await show(ctx, rows.length
    ? [
        "💰 <b>Wallets &amp; BNPL</b>",
        `Customers holding money or credit: <b>${rows.length}</b>`,
        `💳 Total wallet balances: <b>${totalBal.toFixed(2)}</b>`,
        totalOwed > 0 ? `🕒 Total BNPL owed: <b>${totalOwed.toFixed(2)}</b>` : "",
        "",
        "Tap a customer to see their history, add/deduct balance or close their limit.",
      ].filter(Boolean).join("\n")
    : "💰 <b>Wallets &amp; BNPL</b>\n\nNo customer holds a balance or BNPL credit yet.", kb, true);
}

async function walletHistoryView(ctx: Ctx, userId: string): Promise<void> {
  const [u, h] = await Promise.all([getUserById(userId), getUserWalletHistory(userId, 12)]);
  if (!u) { await ctx.reply("User not found."); return fundedUsersView(ctx); }
  const sign = (n: number) => (n >= 0 ? `+${(n / 100).toFixed(2)}` : `${(n / 100).toFixed(2)}`);
  const lines = [
    `🧾 <b>Wallet history — ${escapeHtml(u.label)}</b>`,
    `🆔 <code>${u.telegramId || "—"}</code>`,
    `💳 Balance: <b>${(u.balanceMinor / 100).toFixed(2)} ${u.currency}</b>`,
    "",
  ];
  if (h.rows.length === 0) lines.push("<i>No wallet activity yet.</i>");
  for (const r of h.rows) {
    const when = r.at.toISOString().slice(0, 16).replace("T", " ");
    lines.push(`${r.amountMinor >= 0 ? "🟢" : "🔴"} <b>${sign(r.amountMinor)} ${r.currency}</b> · ${r.type} · ${when}${r.note ? `\n   <i>${escapeHtml(r.note)}</i>` : ""}`);
  }
  const kb = new InlineKeyboard()
    .add(sbtn("➕ Add", cb("adm", "uadd", userId), "success"), sbtn("➖ Deduct", cb("adm", "udeduct", userId), "danger")).row()
    .text("◀️ Back", cb("adm", "uinfo", userId));
  await show(ctx, lines.join("\n"), kb, true);
}

const usd = (m: number): string => `$${(m / 100).toFixed(2)}`;
const pct = (bp: number | null): string => (bp === null ? "—" : `${(bp / 100).toFixed(1)}%`);

async function resellerStmtView(ctx: Ctx): Promise<void> {
  const kb = new InlineKeyboard()
    .add(sbtn("📤 Send now", cb("adm", "rstmtnow"), "success")).row()
    .text("◀️ Back", cb("adm", "m_pay"));
  await show(
    ctx,
    [
      "📊 <b>Reseller statements</b>",
      "",
      "Every API user gets a daily message with:",
      "• orders and units bought",
      "• what they spent",
      "• the same goods at your public price",
      "• 🎁 what their special pricing saved them",
      "• their standing special rates",
      "",
      "It runs once a day automatically. Anyone who bought nothing is skipped — a daily \"you did nothing\" message just gets you muted.",
      "",
      "<i>The margin shown is measured against your public price, and says so. We can't see what a reseller charges their own customers, so calling it their profit would be inventing a number.</i>",
    ].join("\n"),
    kb,
    true,
  );
}

async function twoFaView(ctx: Ctx): Promise<void> {
  const st = await adminTotpState();
  const kb = new InlineKeyboard();
  if (st.enabled) kb.add(sbtn("🔓 Turn 2FA off", cb("adm", "twofaoff"), "danger")).row();
  else kb.add(sbtn(st.pending ? "🔄 Start again" : "🔒 Turn 2FA on", cb("adm", "twofaon"), "success")).row();
  kb.text("◀️ Back", cb("adm", "m_sec"));
  await show(
    ctx,
    [
      "🔒 <b>Two-factor login</b>",
      "",
      st.enabled
        ? "✅ <b>ON</b> — signing in needs your passcode <i>and</i> a 6-digit code from your authenticator app."
        : st.pending
          ? "⏳ <b>Started but not finished.</b> Tap below to scan a fresh QR and send a code."
          : "⚪ <b>OFF</b> — your passcode is the only thing protecting the panel.",
      "",
      "Right now the passcode lives in one Telegram chat. If that chat or the passcode ever leaks, someone else can change prices, read wallets and take your stock. A code from your phone removes that single point of failure and costs you two seconds per login.",
    ].join("\n"),
    kb,
    true,
  );
}

async function profitView(ctx: Ctx, days: number): Promise<void> {
  const r = await profitReport(days);
  const kb = new InlineKeyboard();
  kb.text("7d", cb("adm", "fin", "7")).text("30d", cb("adm", "fin", "30")).text("90d", cb("adm", "fin", "90")).row();
  kb.add(sbtn("⚠️ Thin margins", cb("adm", "thin"), "danger")).row();
  kb.text("◀️ Back", cb("adm", "m_money"));
  const top = r.rows.slice(0, 8).map((p) =>
    `${p.profitMinor >= 0 ? "🟢" : "🔴"} ${escapeHtml(p.name.slice(0, 22))} · ${p.units}× · ${usd(p.profitMinor)} (${pct(p.marginBp)})`,
  );
  await show(
    ctx,
    [
      `💰 <b>Profit & Margin</b> <i>(last ${r.days}d)</i>`,
      "",
      `💵 Revenue: <b>${usd(r.revenueMinor)}</b>`,
      `📦 Cost of goods: <b>${usd(r.costMinor)}</b>`,
      `📈 Profit: <b>${usd(r.profitMinor)}</b>  ·  Margin: <b>${pct(r.marginBp)}</b>`,
      `🧾 Units delivered: <b>${r.units}</b>`,
      ...(r.unpricedUnits > 0
        ? ["", `⚠️ <b>${r.unpricedUnits} unit(s) have no cost set</b>, so they are left out of the numbers above. Set a cost on those products to see the real margin — open the product and tap 💰 Cost.`]
        : []),
      ...(r.lossMakers.length > 0
        ? ["", "🔴 <b>Sold below cost:</b>", ...r.lossMakers.slice(0, 5).map((l) => `• ${escapeHtml(l.name.slice(0, 26))} — took ${usd(l.revenueMinor)}, cost ${usd(l.costMinor)}`)]
        : []),
      ...(top.length > 0 ? ["", "<b>By product</b>", ...top] : ["", "<i>No delivered sales in this window.</i>"]),
    ].join("\n"),
    kb,
    true,
  );
}

async function reconView(ctx: Ctx): Promise<void> {
  const r = await reconcile(24);
  const kb = new InlineKeyboard().text("↻ Refresh", cb("adm", "recon")).text("◀️ Back", cb("adm", "m_money"));
  await show(
    ctx,
    [
      "📒 <b>Reconciliation</b> <i>(last 24h)</i>",
      "",
      "🏦 <b>Money you are holding</b>",
      `Wallet balances: <b>${usd(r.walletLiabilityMinorUsd)}</b> across ${r.walletCount} wallet(s)`,
      "<i>This is customer money you owe them, not profit.</i>",
      "",
      "🔁 <b>Movement</b>",
      `⬇️ Deposits: <b>${usd(r.depositsMinor)}</b>`,
      `🛍 Spent on orders: <b>${usd(r.purchasesMinor)}</b>`,
      `↩️ Refunds: <b>${usd(r.refundsMinor)}</b>`,
      `🎁 Free credit granted: <b>${usd(r.grantsMinor)}</b> <i>(spins, referrals, adjustments)</i>`,
      "",
      "⏳ <b>Open items</b>",
      `Pending top-ups: <b>${r.topupsPendingCount}</b> (${usd(r.topupsPendingMinor)})`,
      `Expired / cancelled orders: <b>${r.expiredOrders}</b> (${usd(r.expiredValueMinor)})`,
      ...(r.unfulfilledPaidOrders > 0
        ? ["", `🚨 <b>${r.unfulfilledPaidOrders} PAID order(s) still undelivered</b> — ${usd(r.unfulfilledPaidValueMinor)}. Deliver these first.`]
        : ["", "✅ Every paid order has been delivered."]),
      ...(r.driftWallets > 0
        ? ["", `🚨 <b>${r.driftWallets} wallet(s) disagree with their ledger</b> (${usd(r.driftMinor)}). The cached balance drifted — tell me and I'll trace it.`]
        : ["✅ Every wallet matches its ledger."]),
    ].join("\n"),
    kb,
    true,
  );
}

async function thinMarginView(ctx: Ctx): Promise<void> {
  const { floorBp, rows, noCost } = await thinMarginProducts();
  const kb = new InlineKeyboard();
  for (const r of rows.slice(0, 10)) kb.text(`${r.underwater ? "🔴" : "🟠"} ${r.name.slice(0, 24)} · ${pct(r.marginBp)}`, cb("adm", "vcost", r.variantId)).row();
  kb.add(sbtn("🎯 Change floor", cb("adm", "marginfl"), "primary")).row();
  kb.text("◀️ Back", cb("adm", "m_money"));
  await show(
    ctx,
    [
      "⚠️ <b>Thin margins</b>",
      `🎯 Your floor: <b>${pct(floorBp)}</b>`,
      "",
      rows.length === 0
        ? "✅ Nothing is priced below your floor right now."
        : [
            `${rows.length} live product(s) earn less than your floor.`,
            "🔴 = you LOSE money on every sale   🟠 = below floor but still profitable",
            "",
            "Tap one to fix its cost, or raise its price in Products.",
          ].join("\n"),
      ...(noCost > 0 ? ["", `ℹ️ ${noCost} active variant(s) have no cost set, so they can't be checked at all.`] : []),
    ].join("\n"),
    kb,
    true,
  );
}

async function qualityView(ctx: Ctx): Promise<void> {
  const { cfg, rows } = await qualityReport();
  const bad = rows.filter((r) => r.bad);
  const kb = new InlineKeyboard();
  kb.add(sbtn(cfg.autoPause ? "🔴 Auto-pause: ON" : "⚪ Auto-pause: OFF", cb("adm", "qualtog"), cfg.autoPause ? "danger" : "primary")).row();
  kb.add(sbtn(`📉 Threshold: ${pct(cfg.thresholdBp)}`, cb("adm", "qualthr"), "primary")).row();
  for (const r of bad.slice(0, 8)) kb.text(`⚠️ ${r.name.slice(0, 24)} · ${pct(r.rateBp)} · ${r.complaints}/${r.delivered}`, cb("adm", "prod", r.productId)).row();
  kb.text("◀️ Back", cb("adm", "m_money"));
  await show(
    ctx,
    [
      "📉 <b>Delivery quality</b>",
      `<i>Complaints per delivery over the last ${cfg.days} days.</i>`,
      "",
      `A product counts as bad at <b>${pct(cfg.thresholdBp)}</b> complaints, once it has at least <b>${cfg.minDeliveries}</b> deliveries.`,
      "",
      bad.length === 0
        ? "✅ Nothing above your threshold. Stock is behaving."
        : `⚠️ <b>${bad.length} product(s) above threshold</b> — likely a dead batch. Tap one to check its stock.`,
      "",
      cfg.autoPause
        ? "🔴 <b>Auto-pause is ON</b> — bad products are hidden from the shop automatically."
        : "⚪ <b>Auto-pause is OFF</b> — you'll be warned but nothing is hidden. Safer, but a bad batch keeps selling until you act.",
      ...(rows.length > 0
        ? ["", "<b>Worst first</b>", ...rows.slice(0, 6).map((r) => `${r.bad ? "⚠️" : "•"} ${escapeHtml(r.name.slice(0, 24))} — ${r.complaints}/${r.delivered} (${pct(r.rateBp)})`)]
        : ["", "<i>No deliveries in this window.</i>"]),
    ].join("\n"),
    kb,
    true,
  );
}

async function recoveryView(ctx: Ctx): Promise<void> {
  const cfg = await getRecoveryConfig();
  const kb = new InlineKeyboard()
    .add(sbtn(cfg.enabled ? "🟢 Reminders: ON" : "⚪ Reminders: OFF", cb("adm", "recovtog"), cfg.enabled ? "success" : "primary")).row()
    .add(sbtn(`⏱ Wait: ${cfg.afterMinutes} min`, cb("adm", "recovmin"), "primary")).row()
    .text("◀️ Back", cb("adm", "m_money"));
  await show(
    ctx,
    [
      "🛒 <b>Checkout recovery</b>",
      "",
      "When someone starts a payment and doesn't finish, we send <b>one</b> reminder with the exact amount and a button back to the order.",
      "",
      `⏱ Sent <b>${cfg.afterMinutes} minutes</b> after the order was created.`,
      `🛡 Skipped if the order has under <b>${cfg.minMinutesLeft} minutes</b> left — reminding someone too late is worse than not at all.`,
      "",
      "Only ever one reminder per order. Nagging loses the customer, not just the sale.",
    ].join("\n"),
    kb,
    true,
  );
}

/**
 * 🏠 Shop layout — one tap per category: ✅ shows it as a tile at the top of
 * 🛍 Shop ("ElevenLabs (3)"), ▫️ lists its products in the normal list.
 */
async function shopLayoutView(ctx: Ctx): Promise<void> {
  const [cats, homeIds] = await Promise.all([listCategoriesAdmin(), getShopHomeCategoryIds()]);
  const home = new Set(homeIds);
  const kb = new InlineKeyboard();
  const ordered = [...cats.filter((c) => home.has(c.id)).sort((a, b) => homeIds.indexOf(a.id) - homeIds.indexOf(b.id)), ...cats.filter((c) => !home.has(c.id))];
  const search = ctx.session.catListFor === "shop" ? ctx.session.catListSearch : undefined;
  const r = pageCats(ordered, ctx.session.catListFor === "shop" ? (ctx.session.catListPage ?? 1) : 1, search, 30);
  r.items.forEach((c, i) => {
    kb.text(`${home.has(c.id) ? "✅" : "▫️"} ${c.name.slice(0, 16)} (${c.productCount})`, cb("adm", "shoptg", c.id));
    if (i % 2 === 1) kb.row();
  });
  kb.row();
  catPagerRow(kb, r, "shoplp", search, "shop");
  kb
    .add(sbtn("➕ New category", cb("adm", "catnew"), "success"), sbtn("🗂 Assign products", cb("adm", "cats"), "primary")).row()
    .text("👀 Preview shop", cb("shp", "home", 1)).row()
    .text("◀️ Back", cb("adm", "home"));
  await show(ctx, [
    "🏠 <b>Shop layout</b>",
    "",
    "Tap a category to put it at the <b>top of 🛍 Shop</b> (✅) as a tile with its product count — two per row, like <i>ElevenLabs (3)</i>. Tap again to remove (▫️).",
    "Their products open from the tile; every other product is listed below as <i>Name — $price (Stock: n)</i>.",
    "",
    homeIds.length ? `✅ On top now: <b>${homeIds.length}</b> (in the order shown first)` : "Nothing on top yet — the shop shows one plain list.",
    cats.length === 0 ? "\nNo categories yet — tap ➕ New category, then 🗂 Assign products to fill it." : "",
    search ? `🔎 Matching “${escapeHtml(search)}”: <b>${r.total}</b>` : "",
    r.pages > 1 ? `<i>Page ${r.page} of ${r.pages} · ${cats.length} categories</i>` : "",
  ].filter(Boolean).join("\n"), kb, true);
}

async function categoriesAdminView(ctx: Ctx): Promise<void> {
  const [cats, homeIds] = await Promise.all([listCategoriesAdmin(), getShopHomeCategoryIds()]);
  const home = new Set(homeIds);
  const kb = new InlineKeyboard().add(sbtn("➕ New category", cb("adm", "catnew"), "success")).row();
  // Six buttons per category against Telegram's 100-button ceiling: past that
  // the WHOLE keyboard is rejected and the screen arrives with no buttons at
  // all, so the list is capped and the remainder is reported in the text.
  const search = ctx.session.catListFor === "cats" ? ctx.session.catListSearch : undefined;
  const r = pageCats(cats, ctx.session.catListFor === "cats" ? (ctx.session.catListPage ?? 1) : 1, search, 12);
  for (const c of r.items) {
    kb.text(`${c.emoji ?? "🗂"} ${c.name.slice(0, 18)} · ${c.productCount}`, cb("adm", "catpick", c.id))
      .text(home.has(c.id) ? "🏠 On shop top ✅" : "🏠 Show on top", cb("adm", "cathome", c.id)).row();
    kb.text("😀", cb("adm", "catemoji", c.id))
      .text("✏️", cb("adm", "catren", c.id))
      .text(c.isActive ? "👁" : "🙈", cb("adm", "cattgl", c.id))
      .text("🗑", cb("adm", "catdel", c.id))
      .row();
  }
  catPagerRow(kb, r, "catlp", search, "cats");
  kb.text("◀️ Back", cb("adm", "m_prod"));
  await show(ctx, [
    "🗂 <b>Categories &amp; grouping</b>",
    "",
    "Customers see these as a grid of tiles under <b>🗂 Shop by Category</b>.",
    "",
    "Tap a category to <b>bulk-assign products</b> to it. Per row: 😀 tile emoji · ✏️ rename · 👁/🙈 show or hide the tile · 🗑 delete.",
    "",
    "🏠 <b>Show on top</b>: the category appears at the top of 🛍 Shop as a tile with its product count (e.g. <i>ElevenLabs (3)</i>), two per row, in the order you add them. Its products open from the tile; all other products are listed below.",
    homeIds.length ? `On shop top now: <b>${homeIds.length}</b>` : "",
    "",
    cats.length === 0 ? "None yet — tap ➕ New category." : `<i>${cats.length} categories. Deleting one moves its products to Uncategorized, never deletes them.</i>`,
    search ? `🔎 Matching “${escapeHtml(search)}”: <b>${r.total}</b>` : "",
    r.pages > 1 ? `<i>Page ${r.page} of ${r.pages} · ${cats.length} categories — use ◀️ ▶️ or 🔎.</i>` : "",
  ].filter(Boolean).join("\n"), kb, true);
}

/** Bulk categoriser: tick products, then move them all into the target category. */
async function categoriseView(ctx: Ctx): Promise<void> {
  const target = ctx.session.catTarget ?? "";
  const cats = await listCategoriesAdmin();
  const cat = cats.find((c) => c.id === target);
  const filter = ctx.session.catFilter ?? "none";
  const r = await listProductsForCategorising({ page: ctx.session.catPage ?? 1, pageSize: 12, filter, search: ctx.session.catSearch });
  const sel = new Set(ctx.session.catSelected ?? []);
  const kb = new InlineKeyboard();

  kb.text(filter === "none" ? "• Uncategorised •" : "Uncategorised", cb("adm", "catfil", "none"))
    .text(filter === "all" ? "• All •" : "All", cb("adm", "catfil", "all"))
    .text(filter === target ? "• In this one •" : "In this one", cb("adm", "catfil", target))
    .row();

  for (const p of r.items) {
    const box = sel.has(p.id) ? "☑️" : "⬜";
    const where = p.categoryName ? ` · ${p.categoryName.slice(0, 10)}` : "";
    kb.text(`${box} ${p.visible ? "👁" : "🙈"} ${p.name.slice(0, 24)}${where}`, cb("adm", "cattog", p.id)).row();
  }
  if (r.pages > 1) {
    if (r.page > 1) kb.text("◀️ Prev", cb("adm", "catpg", String(r.page - 1)));
    kb.text(`${r.page}/${r.pages}`, cb("mnu", "noop"));
    if (r.page < r.pages) kb.text("Next ▶️", cb("adm", "catpg", String(r.page + 1)));
    kb.row();
  }
  kb.text("☑️ This page", cb("adm", "catpage")).text(`☑️ All ${r.total}`, cb("adm", "catall"));
  if (sel.size > 0) kb.text("✖️ Clear", cb("adm", "catclr"));
  kb.row();
  kb.text("🔍 Search", cb("adm", "catsearch")).row();
  if (sel.size > 0) {
    kb.add(sbtn(`🗂 Move ${sel.size} into “${(cat?.name ?? "").slice(0, 14)}”`, cb("adm", "catmove"), "success")).row();
  }
  kb.text("◀️ Categories", cb("adm", "cats"));

  await show(ctx, [
    `🗂 <b>Add products to “${escapeHtml(cat?.name ?? "?")}”</b>`,
    `${r.total} product(s) in this view${ctx.session.catSearch ? ` · search: “${escapeHtml(ctx.session.catSearch)}”` : ""}`,
    sel.size > 0 ? `☑️ <b>${sel.size} selected</b>` : "",
    "",
    "Tick products, then tap Move. Ticks survive paging, filtering and searching.",
  ].filter(Boolean).join("\n"), kb, true);
}

async function ticketsListView(ctx: Ctx): Promise<void> {
  const [rows, open] = await Promise.all([adminListTickets({ limit: 15 }), openTicketCount()]);
  const kb = new InlineKeyboard();
  for (const t of rows) {
    const dot = t.waitingOnUs ? "🔴" : "🟡";
    kb.text(`${dot} ${t.ticketNumber} · ${t.who.slice(0, 12)} · ${t.subject.slice(0, 20)}${t.hasItem ? " 📦" : ""}`, cb("adm", "tk", t.id)).row();
  }
  kb.text("◀️ Back", cb("adm", "m_orders"));
  await show(
    ctx,
    rows.length === 0
      ? "🎫 <b>Support Tickets</b>\n\n✅ Nothing waiting. Good work."
      : [
          "🎫 <b>Support Tickets</b>",
          `📬 Open: <b>${open}</b>`,
          "",
          "🔴 = waiting on us   🟡 = waiting on the customer   📦 = about a delivered item",
        ].join("\n"),
    kb,
    true,
  );
}

async function ticketDetailView(ctx: Ctx, ticketId: string): Promise<void> {
  const t = await adminGetTicket(ticketId);
  if (!t) { await show(ctx, "🎫 Ticket not found.", new InlineKeyboard().text("◀️ Back", cb("adm", "tks")), true); return; }
  const kb = new InlineKeyboard();
  kb.add(sbtn("💬 Reply", cb("adm", "tkre", t.id), "success")).row();
  // Only offered when the ticket is tied to a delivered item — this is how support
  // grants an out-of-warranty replacement, by choice rather than automatically.
  if (t.orderItemId) kb.add(sbtn("🔄 Issue replacement", cb("adm", "tkrepl", t.id), "success")).row();
  const pic = [...t.messages].reverse().find((m) => m.proofFileId);
  if (pic) kb.add(sbtn("📷 View screenshot", cb("adm", "tkpic", pic.id), "primary")).row();
  if (t.status !== "RESOLVED") kb.add(sbtn("✅ Resolve", cb("adm", "tkres", t.id), "primary"));
  if (t.status !== "CLOSED") kb.add(sbtn("🔒 Close", cb("adm", "tkcls", t.id), "danger"));
  kb.row().text("◀️ Back", cb("adm", "tks"));
  const label: Record<string, string> = { CUSTOMER: "🧑 Customer", ADMIN: "🎧 You", SYSTEM: "⚙️" };
  await show(
    ctx,
    [
      `🎫 <b>${t.ticketNumber}</b> · ${t.status.replace(/_/g, " ")}`,
      `👤 ${escapeHtml(t.who)}  🆔 <code>${escapeHtml(t.telegramId)}</code>`,
      ...(t.itemLabel ? [`📦 ${escapeHtml(t.itemLabel)}${t.orderNumber ? ` · ${escapeHtml(t.orderNumber)}` : ""}`] : []),
      "",
      ...t.messages.slice(-10).map((m) =>
        `${label[m.authorType] ?? ""} <i>${m.createdAt.toISOString().slice(5, 16).replace("T", " ")}</i>\n${escapeHtml(m.body).slice(0, 500)}${m.proofFileId ? "\n📷 <i>screenshot</i>" : ""}\n`,
      ),
    ].join("\n"),
    kb,
    true,
  );
}

async function replacementsListView(ctx: Ctx): Promise<void> {
  const rows = await listReplacementRequests("PENDING", 15);
  const kb = new InlineKeyboard();
  for (const r of rows) kb.text(`🔄 ${r.who} · ${r.label.slice(0, 22)} · ${r.orderNumber}`, cb("adm", "rrview", r.id)).row();
  kb.text("◀️ Back", cb("adm", "m_orders"));
  await show(ctx, rows.length
    ? `🔄 <b>Replacement requests</b> (${rows.length} pending)\nTap one to review the screenshot and approve.`
    : "🔄 <b>Replacement requests</b>\n\n✅ Nothing pending — all caught up.", kb, true);
}

async function replacementDetailView(ctx: Ctx, id: string): Promise<void> {
  const r = await getReplacementRequest(id);
  if (!r) { await ctx.reply("Request not found."); return replacementsListView(ctx); }
  const kb = new InlineKeyboard();
  if (r.proofFileId) kb.add(sbtn("📷 View screenshot", cb("adm", "rrpic", r.id), "primary")).row();
  if (r.status === "PENDING") {
    kb.add(sbtn("✅ Approve & replace", cb("adm", "rrok", r.id), "success")).row();
    kb.add(sbtn("❌ Reject", cb("adm", "rrno", r.id), "danger")).row();
  }
  kb.text("◀️ Back", cb("adm", "reps"));
  await show(ctx, [
    `🔄 <b>Replacement request</b>`,
    `👤 ${escapeHtml(r.who)}  🆔 <code>${r.telegramId || "—"}</code>`,
    `📦 ${escapeHtml(r.label)}`,
    `🧾 ${r.orderNumber}`,
    `📌 Status: <b>${r.status}</b>`,
    "",
    `💬 ${escapeHtml(r.reason)}`,
    r.proofFileId ? "" : "\n⚠️ No screenshot was submitted.",
  ].join("\n"), kb, true);
}

/**
 * Bulk picker for a supplier's products.
 *
 * Paged and multi-select. The old screen listed the first 30 with no paging and no
 * selection, so a vendor's 200th product was simply unreachable — you could not
 * hide what you could not see.
 */
const SUP_PAGE_SIZE = 12;

/** Quick-mode label — on the deleted tab a tap restores rather than publishes. */
function deletedTabLabel(only: string): string {
  return only === "deleted" ? "⚡ Tapping = restore instantly" : only === "new" ? "⚡ Tapping = ➕ add to shop instantly" : "⚡ Tapping = publish/hide instantly";
}

/** The rows currently on screen, so an index in callback data can be resolved back to an id. */
async function supplierPageIds(ctx: Ctx, supplierId: string): Promise<string[]> {
  return supplierProductIdsOnPage(supplierId, {
    page: ctx.session.supPage ?? 1,
    pageSize: SUP_PAGE_SIZE,
    only: ctx.session.supFilter ?? "all",
    ...(ctx.session.supSearch ? { search: ctx.session.supSearch } : {}),
  });
}

async function supplierProductsView(ctx: Ctx, supplierId: string): Promise<void> {
  const only = ctx.session.supFilter ?? "all";
  const quick = ctx.session.supMode === "quick";
  const page = ctx.session.supPage ?? 1;
  const sel = new Set(ctx.session.supSelected ?? []);
  const [r, counts, newVis] = await Promise.all([
    listSupplierProducts(supplierId, { page, pageSize: SUP_PAGE_SIZE, only, ...(ctx.session.supSearch ? { search: ctx.session.supSearch } : {}) }),
    countSupplierProductStates(supplierId),
    getSupplierNewVisible(supplierId),
  ]);
  const flash = ctx.session.supFlash;
  // listSupplierProducts clamps the page to the available range. Write the
  // clamped value back, otherwise a session stuck on page 5 of a list that
  // shrank to 2 pages keeps re-clamping on every render.
  ctx.session.supPage = r.page;
  ctx.session.supFlash = undefined;
  const confirm = ctx.session.supConfirm;
  ctx.session.supConfirm = undefined;
  const kb = new InlineKeyboard();

  // Nothing imported yet — offer the one button that actually helps. A vendor
  // whose products all sit under 🆕 Not added HAS products: counting only the
  // added ones showed "Nothing imported yet" for every new vendor, with no way
  // to reach the products and add them.
  if (counts.shown + counts.hidden + counts.deleted + counts.pending === 0) {
    kb.add(sbtn("🔄 Sync catalog now", cb("adm", "supsync", supplierId), "success")).row();
    kb.text("◀️ Back", cb("adm", "sups"));
    await show(ctx, [
      "📂 <b>Supplier products</b>",
      "",
      "Nothing imported yet. Tap 🔄 <b>Sync catalog</b> to see this vendor's products.",
      "",
      "They arrive under 🆕 <b>Not added</b> — nothing is added to your shop (and nothing gets stock) until you ➕ Add it here.",
    ].join("\n"), kb, true);
    return;
  }

  // ── Confirmation gate for the irreversible-looking action ──
  if (confirm === "delete" && sel.size > 0) {
    kb.add(sbtn(`🗑 Yes, delete ${sel.size}`, cb("adm", "spdo", `${supplierId}~delete`), "danger")).row();
    kb.text("✖️ Cancel", cb("adm", "supprods", supplierId));
    await show(ctx, [
      `🗑 <b>Delete ${sel.size} product(s)?</b>`,
      "",
      "They come out of the shop and stop being re-imported by future syncs.",
      "",
      "Existing orders keep their full history, and you can bring them back from the 🗑 <b>Deleted</b> tab.",
    ].join("\n"), kb, true);
    return;
  }

  // ── Filter tabs ──
  const f = (label: string, key: "all" | "visible" | "hidden" | "deleted" | "new") =>
    kb.text(only === key ? `• ${label} •` : label, cb("adm", "spfil", `${supplierId}~${key}`));
  // 🆕 = the vendor's catalogue that is NOT in the shop; the other tabs are
  // the products the operator has added.
  f(`🆕 Not added: ${counts.pending}`, "new"); kb.row();
  f("✅ Added", "all"); f(`👁 ${counts.shown}`, "visible"); f(`🙈 ${counts.hidden}`, "hidden");
  if (counts.deleted > 0) f(`🗑 ${counts.deleted}`, "deleted");
  kb.row();

  // ── Search by name: a vendor with hundreds of products is unworkable by paging ──
  const search = ctx.session.supSearch;
  kb.add(sbtn(search ? `🔎 “${search.slice(0, 20)}” — clear` : "🔎 Search this vendor's products", cb("adm", search ? "spsclr" : "spsrch", supplierId), "primary")).row();

  // ── Mode switch: one-by-one vs bulk ──
  const quickLabel = deletedTabLabel(only);
  kb.add(sbtn(quick ? quickLabel : "☑️ Tapping = tick for bulk", cb("adm", "spmode", supplierId), quick ? "success" : "primary")).row();

  // ── Product rows. Callback carries the ROW INDEX, not the id: two cuids plus
  // the route overflowed Telegram's 64-byte callback_data limit, and cb() throws
  // on overflow, which would take the whole screen down rather than one button.
  const deletedTab = only === "deleted";
  const newTab = only === "new";
  r.items.forEach((p, i) => {
    // The deleted tab used to render a bare 🗑 for every row, so ticks were
    // invisible while "♻️ Restore N" was driven by those very ticks — you could
    // not see what you were about to restore. In quick mode a tap restores
    // outright, so it shows the action rather than a checkbox.
    const box = sel.has(p.id) ? "☑️" : "⬜";
    const mark = deletedTab
      ? (quick ? "♻️" : `${box} 🗑`)
      : newTab
        ? (quick ? "➕" : `${box} 🆕`)
      : (quick ? (p.visible ? "👁" : "🙈") : `${box} ${p.visible ? "👁" : "🙈"}`);
    const stock = p.stock === null ? "" : p.stock <= 0 ? " · ⛔️" : ` · ${p.stock}`;
    kb.text(`${mark} ${p.name.slice(0, 24)} · $${(p.priceMinor / 100).toFixed(2)}${stock}`, cb("adm", "sptog", `${supplierId}~${i}`)).row();
  });

  if (r.pages > 1) {
    if (r.page > 1) kb.text("◀️ Prev", cb("adm", "sppg", `${supplierId}~${r.page - 1}`));
    kb.text(`${r.page}/${r.pages}`, cb("adm", "supprods", supplierId));
    if (r.page < r.pages) kb.text("Next ▶️", cb("adm", "sppg", `${supplierId}~${r.page + 1}`));
    kb.row();
  }

  if (!quick) {
    kb.text("☑️ This page", cb("adm", "sppage", supplierId)).text(`☑️ All ${r.total}`, cb("adm", "spallsel", supplierId));
    if (sel.size > 0) kb.text("✖️ Clear", cb("adm", "spclr", supplierId));
    kb.row();

    if (sel.size > 0) {
      if (deletedTab) {
        kb.add(sbtn(`♻️ Restore ${sel.size}`, cb("adm", "spdo", `${supplierId}~restore`), "success")).row();
      } else if (newTab) {
        kb.add(sbtn(`➕ Add ${sel.size} to shop`, cb("adm", "spdo", `${supplierId}~show`), "success")).row();
        kb.add(sbtn(`🗑 Ignore ${sel.size}`, cb("adm", "spask", `${supplierId}~delete`), "danger")).row();
      } else {
        kb.add(
          sbtn(`👁 Publish ${sel.size}`, cb("adm", "spdo", `${supplierId}~show`), "success"),
          sbtn(`🙈 Hide ${sel.size}`, cb("adm", "spdo", `${supplierId}~hide`), "primary"),
        ).row();
        // Routed through spask, not spdo — deleting on a single tap was too easy.
        kb.add(sbtn(`🗑 Delete ${sel.size}`, cb("adm", "spask", `${supplierId}~delete`), "danger")).row();
      }
    }
  }

  // ── Whole-catalogue shortcuts (uncapped) ──
  if (deletedTab) {
    kb.add(sbtn(`♻️ Restore all ${counts.deleted}`, cb("adm", "spall", `${supplierId}~restore`), "success")).row();
  } else if (newTab) {
    // No "add everything" button on purpose: the whole point is that only the
    // products picked one by one (or ticked) enter the shop.
  } else {
    kb.add(
      sbtn("👁 Publish every product", cb("adm", "spall", `${supplierId}~show`), "primary"),
      sbtn("🙈 Hide every product", cb("adm", "spall", `${supplierId}~hide`), "danger"),
    ).row();
  }
  // New products ALWAYS wait for approval now (alert with ✅ Approve / 🗑 Reject),
  // so the old "arrive visible" switch is gone. Restock posts can be toggled.
  void newVis;
  const restockOn = await getSupplierRestockAnnounce();
  kb.add(sbtn(`📣 Vendor restock posts: ${restockOn ? "✅ ON" : "🚫 OFF"}`, cb("adm", "sprestock", supplierId), restockOn ? "success" : "primary")).row();
  kb.text("🔄 Sync", cb("adm", "supsync", supplierId)).text("◀️ Back", cb("adm", "sups"));

  await show(ctx, [
    flash ? `${flash}\n` : "",
    "📂 <b>Supplier products</b>",
    `👁 ${counts.shown} in shop · 🙈 ${counts.hidden} hidden · 🆕 ${counts.pending} not added${counts.deleted > 0 ? ` · 🗑 ${counts.deleted} deleted` : ""}`,
    only !== "all" ? `<i>Showing: ${only === "new" ? "not added" : only}</i>` : "",
    sel.size > 0 && !quick ? `☑️ <b>${sel.size} selected</b>` : "",
    "",
    r.total === 0 ? "<i>No products match this filter.</i>\n" : "",
    deletedTab
      ? `These are ignored and will not come back with future syncs. Restore puts them back under 🆕 Not added.${quick ? "\n\n⚡ <b>One-by-one:</b> tap any product to restore it immediately." : "\n\n☑️ <b>Bulk:</b> tick products, then tap Restore."}`
      : newTab
        ? `The vendor has these, but they are <b>not in your shop</b> — no listing, no stock, no posts.${quick ? "\n\n⚡ Tap a product to ➕ <b>add it to your shop</b>." : "\n\n☑️ Tick products, then ➕ Add."}`
      : quick
        ? "⚡ <b>One-by-one:</b> tap any product to publish or hide it immediately."
        : "☑️ <b>Bulk:</b> tap products to tick them, then choose an action. Ticks survive paging and filtering.",
    "",
    "🆕 New vendor products never enter your shop by themselves — you get an alert and add only what you want. Stock updates only for products you added.",
  ].filter(Boolean).join("\n"), kb, true);
}

function saleTargetKb(): InlineKeyboard {
  return new InlineKeyboard()
    .text("🛍 Open Shop", cb("adm", "ssaletgt", "menu")).text("📦 A product", cb("adm", "ssaletgt", "prod")).row()
    .text("🎯 Today's Deals", cb("adm", "ssaletgt", "deals")).text("🎁 Refer & Earn", cb("adm", "ssaletgt", "refer")).row()
    .text("🎡 Spin & Win", cb("adm", "ssaletgt", "spin")).text("🎯 Missions", cb("adm", "ssaletgt", "mission")).row()
    .text("🏆 My Tier", cb("adm", "ssaletgt", "tier")).text("💳 Add balance", cb("adm", "ssaletgt", "topup")).row()
    .text("🔗 Custom link", cb("adm", "ssaletgt", "url")).text("🚫 No button", cb("adm", "ssaletgt", "none")).row();
}

function saleColourKb(): InlineKeyboard {
  return new InlineKeyboard()
    .text("🟢 Green", cb("adm", "ssalecol", "success")).text("🔵 Blue", cb("adm", "ssalecol", "primary")).text("🔴 Red", cb("adm", "ssalecol", "danger")).row();
}

function saleFinalKb(): InlineKeyboard {
  return new InlineKeyboard()
    .add(sbtn("📣 Announce now", cb("adm", "ssalego", "now"), "success")).row()
    .text("⏰ Auto — daily", cb("adm", "ssalego", "daily")).text("⏰ Auto — weekly", cb("adm", "ssalego", "weekly")).row()
    .text("✖️ Cancel", cb("adm", "home"));
}

function buildSaleBody(d: NonNullable<Ctx["session"]["saleDraft"]>): string {
  const lines = [d.title ?? "🎉 <b>Special Sale</b>"];
  if (d.body) lines.push("", d.body);
  if (d.endsHours && d.endsHours > 0) lines.push("", `⏳ <b>Hurry — offer ends in ${d.endsHours}h!</b>`);
  return lines.join("\n");
}

async function runSpecialSale(ctx: Ctx, mode: "now" | "daily" | "weekly"): Promise<void> {
  const d = ctx.session.saleDraft;
  if (!d?.title) { await ctx.reply("Sale draft expired — start again."); return sendPanel(ctx, false); }
  const body = buildSaleBody(d);
  // With a photo the body becomes a caption, and Telegram allows 1024 there.
  // Checked before anything is queued: a scheduled campaign that fails at 3am
  // for every recipient is far worse than being told now.
  if (d.photo && body.length > 1024) {
    await ctx.reply(
      `⚠️ Not sent. With an image the text becomes a caption, and Telegram allows 1024 characters — this sale is ${body.length}.\n\nShorten the text, or remove the image.`,
      { reply_markup: new InlineKeyboard().text("🗑 Remove image", cb("adm", "salenophoto")).row().text("✖️ Cancel", cb("adm", "home")) },
    );
    return;
  }
  const common = { title: "", body, bodyIsHtml: true, segment: "all" as const, buttonText: d.btnText, buttonUrl: d.btnUrl, buttonStyle: d.btnStyle, imageUrl: d.photo, createdById: "bot-admin" };
  ctx.session.saleDraft = undefined;
  if (mode === "now") {
    const r = await sendBroadcast(common);
    await ctx.reply(`📣 Special sale${d.photo ? " (with image)" : ""} announced to ${r.targets} users. 🎉`);
  } else {
    await scheduleBroadcast({ ...common, scheduledAt: new Date(Date.now() + 60_000), recurrence: mode });
    await ctx.reply(`⏰ Special sale scheduled to auto-announce <b>${mode}</b> (starting shortly). 🎉`, { parse_mode: "HTML" });
  }
  await sendPanel(ctx, false);
}

async function bharatpeView(ctx: Ctx): Promise<void> {
  const cfg = await getUpiProvider();
  const mask = (v: string): string => (v ? `${v.slice(0, 4)}…${v.slice(-4)} (${v.length} chars)` : "—");
  const kb = new InlineKeyboard()
    .text("🔗 Endpoint URL", cb("adm", "bpset", "endpoint")).text("🏪 Merchant ID", cb("adm", "bpset", "merchantId")).row()
    .text("🔑 API key / Token", cb("adm", "bpset", "token")).text("🍪 Cookie", cb("adm", "bpset", "cookie")).row()
    .text("🆔 UPI ID", cb("adm", "bpset", "upiId")).row()
    .add(sbtn("🧪 Test connection", cb("adm", "bptest"), "success")).row()
    .text("◀️ Back", cb("adm", "m_pay"));
  await show(ctx, [
    "🏦 <b>BharatPe verification</b>",
    "",
    cfg
      ? "🟢 <b>Configured.</b> Incoming credits are read automatically and matched to orders."
      : "🔴 <b>Not configured.</b> Nothing can confirm a payment arrived, so UPI orders rely on your approval.",
    "",
    `🔗 Endpoint: <code>${escapeHtml(cfg?.endpoint || "—")}</code>`,
    `🏪 Merchant: <code>${escapeHtml(cfg?.merchantId || "—")}</code>`,
    `🆔 UPI ID: <code>${escapeHtml(cfg?.upiId || "—")}</code>`,
    `🔑 Token: <code>${escapeHtml(mask(cfg?.token ?? ""))}</code>`,
    `🍪 Cookie: <code>${escapeHtml(mask(cfg?.cookie ?? ""))}</code>`,
    "",
    "<b>Once this works, a UPI order only delivers when a real credit</b> with the same reference and amount is found in your account. The reference alone is never enough.",
    "",
    "<i>Credentials are encrypted at rest and never shown in full. If the session or key stops working you'll be alerted — verification failing silently would look just like a quiet day.</i>",
  ].join("\n"), kb, true);
}

async function upiAutoView(ctx: Ctx): Promise<void> {
  const p = await getUpiAutoPolicy();
  const kb = new InlineKeyboard()
    .add(p.enabled
      ? sbtn("🛑 Turn OFF auto-delivery", cb("adm", "upiautooff"), "danger")
      : sbtn("⚡ Turn ON auto-delivery", cb("adm", "upiautoon"), "success")).row()
    .text(`✏️ Max auto amount: ₹${(p.maxMinor / 100).toFixed(0)}`, cb("adm", "upiautocap")).row()
    .text("◀️ Back", cb("adm", "m_pay"));
  await show(ctx, [
    "⚡ <b>UPI auto-delivery</b>",
    "",
    p.enabled
      ? "🟢 <b>ON</b> — a valid UTR delivers the order immediately, with no tap from you."
      : "🔴 <b>OFF</b> — every UPI payment waits for your approval.",
    "",
    "<b>What is checked automatically</b>",
    "• The UTR is 12 digits",
    "• It has never settled any other order or top-up",
    "• It belongs to this order alone, inside its payment window",
    "",
    "<b>What cannot be checked</b>",
    "BharatPe publishes no API to ask whether the money actually arrived. A valid-looking",
    "reference is accepted on trust, so auto-delivery is deliberately bounded:",
    `• Orders above <b>₹${(p.maxMinor / 100).toFixed(0)}</b> always come to you`,
    "• A customer's <b>first order</b> always comes to you",
    "",
    "Every auto-delivery is announced in your alerts so you can spot-check it against BharatPe.",
  ].join("\n"), kb, true);
}

async function maintenanceView(ctx: Ctx): Promise<void> {
  const m = await getMaintenance();
  const kb = new InlineKeyboard()
    .add(
      m.enabled
        ? sbtn("✅ Reopen the shop", cb("adm", "maintoff"), "success")
        : sbtn("🛠 Close the shop", cb("adm", "mainton"), "danger"),
    ).row()
    .text("✏️ Edit the closed message", cb("adm", "maintmsg")).row()
    .text("◀️ Back", cb("adm", "m_sec"));
  await show(ctx, [
    "🛠 <b>Maintenance Mode</b>",
    "",
    m.enabled
      ? "🔴 <b>The shop is CLOSED.</b> Customers see the message below and can't browse, order or pay."
      : "🟢 <b>The shop is OPEN.</b> Everything works normally.",
    "",
    "<b>Customers currently see:</b>",
    m.message,
    "",
    "<i>You keep full access while it's closed — admins bypass the gate, so you can always reopen from here.</i>",
  ].join("\n"), kb, true);
}

export async function handleAdminCallback(ctx: Ctx, action: string, args: string[]): Promise<void> {
  if (action === "logout") {
    const tgId = ctx.from?.id;
    if (await isAlwaysAdmin(tgId)) {
      await ctx.answerCallbackQuery({ text: "You are the permanent admin — this panel never logs out.", show_alert: true }).catch(() => undefined);
      await show(ctx, "👑 You are the <b>permanent admin</b>, so there is nothing to log out of. To turn that off: 🔐 Security → 👑 Permanent admin → Remove.", new InlineKeyboard().text("◀️ Back", cb("adm", "home")), true);
      return;
    }
    if (tgId !== undefined) {
      await getRedis().del(sessionKey(tgId));
      await getRedis().srem(BOT_ADMIN_MEMBERS_KEY, String(tgId));
    }
    await ctx.answerCallbackQuery({ text: "Logged out" }).catch(() => undefined);
    await show(ctx, "🚪 Logged out of the admin panel.", new InlineKeyboard(), true);
    return;
  }
  if (!(await guard(ctx))) return;
  if (!AGENT_ACTIONS.has(action) && (await isAgentOnly(ctx.from?.id))) {
    await ctx.answerCallbackQuery({ text: "Support agents can't open that section.", show_alert: true }).catch(() => undefined);
    return;
  }
  await ctx.answerCallbackQuery().catch(() => undefined);
  const id = args[0] ?? "";

  switch (action) {
    case "home":
      // Every ✖️ Cancel on an askStep() prompt points here, and 🏠 Panel lands
      // here too — but `awaiting` is only ever cleared when a text message
      // arrives. So cancelling a prompt left the state armed: tap 🔑 Add stock
      // keys, tap Cancel, type anything at all, and that line was added as a
      // license key. Navigating back to the panel abandons the prompt, so the
      // pending step and the id it was going to act on go with it.
      ctx.session.awaiting = null;
      ctx.session.admProductId = ctx.session.admVariantId = ctx.session.admOrderId = undefined;
      ctx.session.admManualItemId = ctx.session.userTarget = ctx.session.ticketId = undefined;
      ctx.session.admReplaceId = ctx.session.bpField = ctx.session.btnKey = undefined;
      ctx.session.catTarget = ctx.session.revTarget = ctx.session.tstTarget = undefined;
      ctx.session.supTarget = ctx.session.dmTarget = undefined;
      ctx.session.pendEmojiId = ctx.session.pendEmojiGlyph = undefined;
      return sendPanel(ctx, true);
    case "bharatpe": return bharatpeView(ctx);
    case "bpset":
      ctx.session.bpField = id;
      ctx.session.awaiting = "admin_bp_value";
      await askStep(ctx, `🏦 Send the <b>${escapeHtml(id)}</b> value. Your message is deleted straight after so it doesn't sit in the chat.`);
      return;
    case "bptest": {
      const cfg = await getUpiProvider();
      if (!cfg?.endpoint) { flash(ctx, "⚠️ Set the endpoint URL first."); return bharatpeView(ctx); }
      // Tell the admin something is happening: the request can take seconds and
      // a silent button is indistinguishable from a broken one.
      await ctx.reply("🧪 Testing the connection…");
      let out: string;
      try {
        // Probe first, so the RAW response can be shown. Without this the only
        // way to see what the API actually returned was browser devtools.
        const probe = await probeUpiEndpoint(cfg);
        const rows = await fetchUpiCredits(cfg).catch(() => [] as Array<Record<string, unknown>>);
        const usable = rows.map(mapCreditRow).filter(Boolean).length;
        // Store what was just fetched, then report the LEDGER — delivery is
        // gated on stored credits, so a test that only proves the API reads
        // left the actual blocker invisible.
        const storedNow = await pollUpiCredits().catch(() => 0);
        const led = await upiLedgerSummary();
        out = [
          `🧪 <b>Connection test</b>`,
          `HTTP <b>${probe.status}</b> · ${escapeHtml(probe.ctype.split(";")[0] || "?")}`,
          `Rows found: <b>${rows.length}</b> · readable as credits: <b>${usable}</b>`,
          "",
          rows.length === 0
            ? "⚠️ The call succeeded but returned <b>no transactions</b>. Usually the URL is missing a date range (<code>fromDate</code>/<code>toDate</code>) or there is simply no recent activity. Copy the URL your dashboard uses when it IS showing transactions."
            : usable === 0
              ? "⚠️ Rows came back but none could be read as credits — the field names differ. Send the sample below and they can be mapped."
              : "✅ Working. Credits will be matched to orders automatically.",
          "",
          "",
          `💾 <b>Stored credits:</b> ${led.total} (${led.matched} matched to orders)`,
          storedNow > 0 ? `➕ Just stored ${storedNow} new` : "",
          led.latestUtr ? `🕐 Latest: <code>${escapeHtml(led.latestUtr)}</code>` : "⚠️ Ledger is EMPTY — nothing can auto-deliver until credits are stored.",
          "",
          "<b>Raw response (first 600 chars):</b>",
          `<code>${escapeHtml(probe.body.slice(0, 600))}</code>`,
        ].join("\n");
      } catch (e) {
        const msg = String(e instanceof Error ? e.message : e);
        out = [
          "❌ <b>Connection failed</b>",
          `<code>${escapeHtml(msg).slice(0, 200)}</code>`,
          "",
          /abort/i.test(msg)
            ? "The request timed out after 10s — check the host is reachable from the server."
            : "Check the endpoint URL, then re-copy the Cookie and Token (sessions expire quickly).",
        ].join("\n");
      }
      await ctx.reply(out, { parse_mode: "HTML" });
      return bharatpeView(ctx);
    }
    case "upiauto": return upiAutoView(ctx);
    case "upiautoon": {
      await setUpiAutoApprove(true);
      flash(ctx, "⚡ <b>Auto-delivery ON.</b> Spot-check the alerts against BharatPe.");
      return upiAutoView(ctx);
    }
    case "upiautooff": {
      await setUpiAutoApprove(false);
      flash(ctx, "🛑 <b>Auto-delivery OFF.</b> UPI payments wait for your approval again.");
      return upiAutoView(ctx);
    }
    case "upiautocap":
      ctx.session.awaiting = "admin_upi_auto_cap";
      await askStep(ctx, "✏️ Send the highest order value to auto-deliver, in rupees (e.g. <code>500</code>). Anything above it comes to you.");
      return;
    case "maint": return maintenanceView(ctx);
    case "mainton": {
      await setMaintenance(true);
      flash(ctx, "🛠 <b>Shop closed.</b> Customers now see the maintenance message. You still have full access.");
      return maintenanceView(ctx);
    }
    case "maintoff": {
      await setMaintenance(false);
      flash(ctx, "✅ <b>Shop reopened.</b> Customers can browse and order again.");
      return maintenanceView(ctx);
    }
    case "maintmsg":
      ctx.session.awaiting = "maint_msg";
      await askStep(ctx, "✏️ Send the message customers should see while the shop is closed.\n\nHTML like <b>bold</b> is allowed.");
      return;
    // m_money was missing from this list while MENUS defined its rows and six
    // buttons pointed at it, so 💰 Money fell through to the default and did
    // nothing — including four "◀️ Back" buttons that dead-ended there.
    case "m_money":
    case "m_prod": case "m_orders": case "m_stats": case "m_pay": case "m_mkt": case "m_content": case "m_sec": case "m_tools":
      await showSubmenu(ctx, `m_${action.slice(2)}`);
      return;
    case "ssale":
      ctx.session.saleDraft = {};
      ctx.session.awaiting = "sale_title";
      await askStep(ctx, "🎉 <b>Special Sale</b>\nStep 1 — send the <b>title/headline</b> (premium emoji OK):");
      return;
    case "ssaletgt": {
      const d = ctx.session.saleDraft ?? {};
      if (id === "none") { ctx.session.saleDraft = { ...d, btnText: undefined, btnUrl: undefined }; ctx.session.awaiting = "sale_timer"; await askStep(ctx, "⏳ Send a countdown in <b>hours</b> (e.g. 24), or <code>-</code> to skip:"); return; }
      // Any in-bot section can be the button target via a start deep link.
      const sections: Record<string, string> = { menu: "shop", deals: "deals", refer: "refer", spin: "spin", mission: "mission", tier: "tier", topup: "topup" };
      if (sections[id]) {
        ctx.session.saleDraft = { ...d, btnUrl: `https://t.me/${ctx.me.username}?start=${sections[id]}` };
        ctx.session.awaiting = "sale_btntext";
        await askStep(ctx, "Send the <b>button label</b> (e.g. 🎁 Refer &amp; earn now):");
        return;
      }
      if (id === "url") { ctx.session.awaiting = "sale_url"; await askStep(ctx, "🔗 Send the full <b>URL</b> the button should open:"); return; }
      if (id === "prod") { await show(ctx, "📦 Pick the product to link:", await (async () => { const kb = new InlineKeyboard(); const ps = await listProductsBrief(30); for (const pr of ps) kb.text(`${pr.iconEmoji ? pr.iconEmoji + " " : ""}${pr.name.slice(0, 30)}`, cb("adm", "ssaleprod", pr.id)).row(); kb.text("◀️ Back", cb("adm", "home")); return kb; })(), true); return; }
      return;
    }
    case "ssaleprod": {
      const pr = await getProductBriefById(id);
      ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), btnUrl: pr ? `https://t.me/${ctx.me.username}?start=p_${pr.slug}` : undefined };
      ctx.session.awaiting = "sale_btntext";
      await askStep(ctx, "Send the <b>button label</b> (e.g. ⚡ Grab the deal):");
      return;
    }
    case "ssalecol":
      ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), btnStyle: id };
      ctx.session.awaiting = "sale_timer";
      await askStep(ctx, "⏳ Send a countdown in <b>hours</b> (e.g. 24), or <code>-</code> to skip:");
      return;
    case "ssalego": return runSpecialSale(ctx, (id === "daily" || id === "weekly" ? id : "now"));
    case "flashhead": {
      const cur = (await getFlashHeadline()).trim();
      ctx.session.awaiting = "admin_flash_headline";
      await askStep(ctx, [
        "🔥 <b>Flash sale headline</b>",
        "The hook at the top of every sale announcement (premium emoji OK).",
        "",
        "💡 Send <b>several lines</b> and the bot rotates them — a different hook on every sale, so regulars keep reading them.",
        cur ? `\nCurrent:\n${cur}` : "\nUsing the built-in rotating hooks.",
        "\nSend one or more headlines, or <code>-</code> to go back to the built-in set.",
      ].join("\n"));
      return;
    }
    case "m_users": return usersMenuView(ctx);
    case "rsapps": return resellerAppsView(ctx, id === "A" ? "APPROVED" : id === "R" ? "REJECTED" : "PENDING");
    case "rsok": case "rsno": {
      const who = `tg:${ctx.from?.id ?? "?"}`;
      if (action === "rsno") {
        // Ask for a short reason (the applicant sees it); "-" = no reason.
        ctx.session.awaiting = "admin_rs_reject";
        ctx.session.rsRejectId = id;
        await askStep(ctx, "❌ Reject this application — send a short reason the applicant will see (or <code>-</code> for none):");
        return;
      }
      const r = await reviewResellerApplication(id ?? "", true, who);
      flash(ctx, r.ok ? `✅ Approved ${r.name ?? ""} — they've been notified.` : `Already ${(r.status ?? "handled").toLowerCase()}.`);
      return resellerAppsView(ctx);
    }
    case "rswd": {
      const ok = await revokeResellerApproval(id ?? "", `tg:${ctx.from?.id ?? "?"}`);
      flash(ctx, ok ? "🚫 Access withdrawn." : "Nothing to change.");
      return resellerAppsView(ctx, "APPROVED");
    }
    case "rsinv": {
      const many = id === "10";
      const inv = await createResellerInvite({ maxUses: many ? 10 : 1, days: many ? 30 : 14, label: many ? "10 uses" : "1 use", createdById: `tg:${ctx.from?.id ?? "?"}` });
      const url = resellerInviteUrl(inv.code);
      await ctx.reply(`🔗 <b>Invite link</b> (${many ? "10 uses · 30 days" : "1 use · 14 days"})\n\n<code>${escapeHtml(url ?? inv.code)}</code>\n\nWhoever signs up with it is approved instantly. Share it only with resellers you trust.`, {
        parse_mode: "HTML",
        ...(url ? { reply_markup: new InlineKeyboard().copyText("📋 Copy link", url) } : {}),
      });
      return resellerAppsView(ctx);
    }
    case "rsinvx": {
      await revokeResellerInvite(id ?? "");
      flash(ctx, "🗑 Invite link disabled.");
      return resellerAppsView(ctx);
    }
    case "rsgate": {
      const g = await getResellerGate();
      await setResellerGate(id === "r" ? { required: !g.required } : { grandfather: !g.grandfather });
      return resellerAppsView(ctx);
    }
    case "uview": return usersListView(ctx);
    case "uinfo": return userDetailView(ctx, id);
    case "uord": {
      // "<userId>~<page>" — the userId is a cuid, so this stays inside the
      // 64-byte callback-data limit.
      const [uid, pg] = id.split("~");
      return userOrdersView(ctx, uid ?? "", Number.parseInt(pg ?? "1", 10) || 1);
    }
    case "logs": return logsMenuView(ctx);
    case "logv": return logsView(ctx, id);
    case "logclr": {
      await clearLogs((id || "error") as LogChannel);
      flash(ctx, "🧹 Cleared.");
      return logsMenuView(ctx);
    }
    case "loy": {
      const tiers = await getTiers();
      const kb = new InlineKeyboard()
        .add(sbtn("✏️ Edit tiers", cb("adm", "loyedit"), "primary")).row()
        .text("◀️ Back", cb("adm", "m_users"));
      await show(ctx, [
        "🏆 <b>Loyalty Tiers</b>",
        "",
        "Tiers are calculated from each customer's real lifetime spend on completed orders, and they are told when they level up.",
        "",
        ...tiers.map((t) => `<b>${escapeHtml(t.name)}</b> — from <b>${(t.minSpendMinor / 100).toFixed(2)}</b> · ${escapeHtml(t.perk)}`),
        "",
        "<i>Send gifts from 🎁 Gifts — the bot notifies the customer and you deliver by hand.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "loyedit":
      ctx.session.awaiting = "admin_loy_tiers";
      await askStep(ctx, [
        "✏️ <b>Edit tiers</b> — one per line as <code>Name | minimum spend | perk</code>",
        "",
        "Example:",
        "<code>Bronze | 0 | Member pricing</code>",
        "<code>Silver | 50 | Priority support</code>",
        "<code>Gold | 250 | Priority support + gifts</code>",
      ].join("\n"));
      return;
    case "gifts": {
      const rows = await listGifts("PENDING", 12);
      const kb = new InlineKeyboard().add(sbtn("🎁 Send a gift", cb("adm", "giftnew"), "success")).row();
      for (const g of rows) kb.text(`✅ Mark delivered — ${g.who.slice(0, 14)} · ${g.title.slice(0, 16)}`, cb("adm", "giftdone", g.id)).row();
      kb.text("◀️ Back", cb("adm", "m_users"));
      await show(ctx, [
        "🎁 <b>Gifts</b>",
        rows.length ? `🕐 <b>${rows.length}</b> waiting for you to deliver` : "✅ Nothing pending",
        "",
        ...rows.flatMap((g) => [`🎁 <b>${escapeHtml(g.title)}</b> → ${escapeHtml(g.who)}${g.tier ? ` (${g.tier})` : ""}`, g.detail ? `   <i>${escapeHtml(g.detail).slice(0, 120)}</i>` : ""]),
        "",
        "<i>The customer has already been notified. Send the gift yourself, then mark it delivered.</i>",
      ].filter((l) => l !== "").join("\n"), kb, true);
      return;
    }
    case "giftnew":
      ctx.session.awaiting = "admin_gift_user";
      await askStep(ctx, "🎁 Send the customer's <b>@username</b> or <b>Telegram ID</b>:");
      return;
    case "giftdone": {
      const ok = await markGiftDelivered(id, "bot-admin");
      await ctx.reply(ok ? "✅ Marked delivered — the customer has been told." : "Couldn't update that gift.");
      return handleAdminCallback(ctx, "gifts", []);
    }
    case "spncfg": {
      const [cfg, st] = await Promise.all([getSpinConfig(), spinStats()]);
      const kb = new InlineKeyboard()
        .add(sbtn(cfg.enabled ? "✅ ON — turn off" : "🚫 OFF — turn on", cb("adm", "spntog"), cfg.enabled ? "success" : "danger")).row()
        .add(sbtn("🎯 Minimum to win", cb("adm", "spnmin"), "primary"), sbtn("🎁 Max reward", cb("adm", "spnmax"), "primary")).row()
        .add(sbtn("🔁 Spins per day", cb("adm", "spnday"), "primary")).row()
        .add(sbtn("🎯 Challenge amounts", cb("adm", "spntgt"), "primary"), sbtn("⏳ Days to finish", cb("adm", "spnexp"), "primary")).row()
        .text("◀️ Back", cb("adm", "m_users"));
      await show(ctx, [
        "🎡 <b>Spin &amp; Win</b>",
        `Status: <b>${cfg.enabled ? "ON" : "OFF"}</b>`,
        "",
        "A spin assigns a <b>spend challenge</b>. When the customer reaches it, the reward is credited to their wallet automatically.",
        "",
        "<b>One spin per purchase</b>:",
        `• orders under <b>${(cfg.minSpendMinor / 100).toFixed(2)}</b> → “better luck next time”`,
        `• otherwise a random <b>0.01%–${(cfg.rewardBp / 100).toFixed(1)}%</b> of the order, capped at <b>${(cfg.maxRewardMinor / 100).toFixed(2)}</b>`,
        `• at most <b>${cfg.maxSpinsPerDay}</b> spins per customer per day`,
        "",
        `🎯 Legacy challenge amounts: ${cfg.targetsMinor.map((t) => `<b>${(t / 100).toFixed(2)}</b>`).join(" · ")}`,
        `🎁 Reward: <b>${(cfg.rewardBp / 100).toFixed(1)}%</b> of the amount (hard-capped at <b>${(REWARD_CAP_BP / 100).toFixed(0)}%</b> in code)`,
        `⏳ Time to finish: <b>${cfg.expiryDays}</b> days`,
        "",
        `📊 Active: <b>${st.active}</b> · Completed: <b>${st.completed}</b> · Paid out: <b>${(st.paidMinor / 100).toFixed(2)}</b>`,
        "",
        "<i>Only spend AFTER the spin counts, verified from completed orders. Each reward is credited once.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "spntog": {
      const cfg = await getSpinConfig();
      const n = await setSpinConfig({ enabled: !cfg.enabled });
      await ctx.reply(n.enabled ? "🎡 Spin & Win is ON — customers can spin from My Account." : "🚫 Spin & Win is OFF.");
      return handleAdminCallback(ctx, "spncfg", []);
    }
    case "promo": {
      const f = await getPromoFlags();
      const row = (k: string, label: string, on: boolean) => sbtn(`${on ? "✅" : "🚫"} ${label}`, cb("adm", "promotog", k), on ? "success" : "danger");
      const kb = new InlineKeyboard()
        .add(row("spin", "Spin & Win", f.spin)).row()
        .add(row("referral", "Referral rewards", f.referral)).row()
        .add(row("loyalty", "Loyalty tiers & gifts", f.loyalty)).row()
        .add(row("cashback", "Cashback", f.cashback)).row()
        .text("◀️ Back", cb("adm", "m_users"));
      await show(ctx, [
        "🎚 <b>Reward Promotions</b>",
        "",
        "Switch any programme off instantly — no deploy needed.",
        "",
        "<i>Turning one off stops the PAYOUT, not just the button. Anything already credited stays credited.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "promotog": {
      const key = (id || "spin") as "spin" | "referral" | "loyalty" | "cashback";
      const f = await getPromoFlags();
      const next = await setPromoFlag(key, !f[key]);
      await ctx.answerCallbackQuery({ text: next[key] ? "Turned on" : "Turned off" }).catch(() => undefined);
      return handleAdminCallback(ctx, "promo", []);
    }
    case "spnday":
      ctx.session.awaiting = "admin_spn_day";
      await askStep(ctx, "🔁 How many spins may one customer take per day? (e.g. <code>3</code>)");
      return;
    case "spnmin":
      ctx.session.awaiting = "admin_spn_min";
      await askStep(ctx, "🎯 Orders <b>below</b> this amount win nothing. Send the amount (e.g. <code>10</code>):");
      return;
    case "spnmax":
      ctx.session.awaiting = "admin_spn_max";
      await askStep(ctx, "🎁 Most a single spin can ever pay. Send the amount (e.g. <code>0.01</code>):");
      return;
    case "spntgt":
      ctx.session.awaiting = "admin_spn_targets";
      await askStep(ctx, "🎯 Send the challenge amounts, comma separated (e.g. <code>50, 100, 250</code>):");
      return;
    case "spnexp":
      ctx.session.awaiting = "admin_spn_days";
      await askStep(ctx, "⏳ How many <b>days</b> does a customer get to finish a challenge? (e.g. <code>14</code>)");
      return;
    case "ufund": return fundedUsersView(ctx);
    case "uhist": return walletHistoryView(ctx, id);
    case "ubnpl":
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_bnpl_user";
      await askStep(ctx, "🕒 Send the <b>BNPL credit limit</b> for this customer (their currency, e.g. <code>50</code>). Send <code>0</code> to remove the limit:");
      return;
    case "ubnpladd":
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_bnpl_add";
      await askStep(ctx, "➕ Amount to <b>add</b> to their BNPL credit limit (their currency, e.g. <code>10</code>):");
      return;
    case "ubnpldeduct":
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_bnpl_deduct";
      await askStep(ctx, "➖ Amount to <b>deduct</b> from their BNPL credit limit (e.g. <code>10</code>). The limit stops at 0:");
      return;
    case "ubnplpaid": {
      const st = await getBnplStatus(id).catch(() => null);
      if (!st || st.outstandingMinor <= 0) { await ctx.reply("This customer owes nothing on BNPL."); return userDetailView(ctx, id); }
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_bnpl_settle";
      await askStep(ctx, [
        `💵 They owe <b>${(st.outstandingMinor / 100).toFixed(2)} ${st.currency}</b>.`,
        "",
        "Send how much they paid you <b>outside the bot</b> (cash, UPI, transfer) — e.g. <code>30</code>.",
        "Send <code>all</code> to clear the whole amount.",
        "",
        "<i>This only reduces what they owe. Their wallet is not touched, and their credit limit stays as it is.</i>",
      ].join("\n"));
      return;
    }
    case "ubnplclose": {
      const kb = new InlineKeyboard()
        .add(sbtn("🔒 Close limit only", cb("adm", "ubnpldo", `${id}~keep`), "primary")).row()
        .add(sbtn("🧹 Close + write off what is owed", cb("adm", "ubnpldo", `${id}~off`), "danger")).row()
        .text("◀️ Back", cb("adm", "uinfo", id));
      await show(ctx, [
        "🔒 <b>Close BNPL</b>",
        "",
        "<b>Close limit only</b> — they can't borrow again, but still owe what is outstanding.",
        "<b>Write off</b> — clears the limit AND forgives the outstanding amount. This cannot be undone.",
      ].join("\n"), kb, true);
      return;
    }
    case "ubnpldo": {
      const [uid, mode] = (id || "").split("~");
      if (!uid) return;
      const r = await closeBnpl(uid, mode === "off");
      await ctx.reply(
        r.ok
          ? mode === "off"
            ? `🧹 BNPL closed and <b>${(r.clearedMinor / 100).toFixed(2)}</b> written off.`
            : "🔒 BNPL limit closed. The outstanding amount still stands."
          : "Couldn't update that customer.",
        { parse_mode: "HTML" },
      );
      return userDetailView(ctx, uid);
    }
    case "ulook":
      ctx.session.awaiting = "admin_user_lookup";
      await askStep(ctx, "🔎 Send the customer's @username or Telegram ID:");
      return;
    case "uadd":
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_user_addbal";
      await askStep(ctx, "➕ Amount to <b>add</b> to their wallet (their currency, e.g. 10):");
      return;
    case "udeduct":
      ctx.session.userTarget = id; ctx.session.awaiting = "admin_user_deductbal";
      await askStep(ctx, "➖ Amount to <b>deduct</b> from their wallet (e.g. 10):");
      return;
    case "uban":
      await setUserBanned(id, true);
      flash(ctx, "🚫 User banned — they can no longer use the bot.");
      return userDetailView(ctx, id);
    case "uunban":
      await setUserBanned(id, false);
      flash(ctx, "✅ User unbanned.");
      return userDetailView(ctx, id);
    case "sales": return salesView(ctx);
    case "sups": return suppliersView(ctx);
    case "supadd":
      ctx.session.supDraft = {};
      ctx.session.awaiting = "admin_sup_name";
      await askStep(ctx, "🏭 <b>Add supplier</b>\nStep 1/4 — send a <b>name</b> for this supplier:");
      return;
    case "spsrch":
      ctx.session.supTarget = id;
      ctx.session.awaiting = "admin_sup_search";
      await askStep(ctx, "🔎 Send part of the product name (e.g. <code>netflix</code>):");
      return;
    case "spsclr":
      ctx.session.supSearch = undefined; ctx.session.supPage = 1;
      return supplierProductsView(ctx, id);
    case "supnew":
      // From the "N products from vendor" alert: straight to 🆕 Not added, one tap = add.
      ctx.session.supSearch = undefined;
      ctx.session.supSelected = []; ctx.session.supPage = 1; ctx.session.supFilter = "new"; ctx.session.supMode = "quick";
      ctx.session.supTarget = id;
      return supplierProductsView(ctx, id);
    case "supprods":
      // A fresh open starts with a clean selection.
      if (ctx.session.supTarget !== id) {
        ctx.session.supSearch = undefined;
        ctx.session.supSelected = []; ctx.session.supPage = 1; ctx.session.supFilter = "all"; ctx.session.supMode = "select";
        // Nothing added from this vendor yet: open on 🆕 Not added, where one
        // tap adds a product — not on an empty "Added" tab.
        const c = await countSupplierProductStates(id).catch(() => null);
        if (c && c.shown + c.hidden === 0 && c.pending > 0) { ctx.session.supFilter = "new"; ctx.session.supMode = "quick"; }
      }
      ctx.session.supTarget = id;
      return supplierProductsView(ctx, id);
    case "spmode": {
      ctx.session.supMode = ctx.session.supMode === "quick" ? "select" : "quick";
      if (ctx.session.supMode === "quick") ctx.session.supSelected = [];
      return supplierProductsView(ctx, id);
    }
    case "spfil": {
      const [supId, key] = id.split("~");
      if (!supId) return;
      const prev = ctx.session.supFilter ?? "all";
      const next = key === "visible" || key === "hidden" || key === "deleted" || key === "new" ? key : "all";
      ctx.session.supFilter = next;
      ctx.session.supPage = 1;
      // Ticks survive all ↔ visible ↔ hidden, which is what the view promises.
      // They are only dropped when crossing the deleted boundary: a deleted id
      // carried into Publish/Hide silently matches nothing (those actions filter
      // deletedAt: null), so the admin would tap "Publish 12" and be told 0 were
      // published with no explanation.
      if ((prev === "deleted") !== (next === "deleted") || (prev === "new") !== (next === "new")) {
        const had = (ctx.session.supSelected ?? []).length;
        ctx.session.supSelected = [];
        if (had > 0) ctx.session.supFlash = `✖️ Cleared ${had} tick(s) — this tab has its own actions.`;
      }
      return supplierProductsView(ctx, supId);
    }
    case "sppg": {
      const [supId, pg] = id.split("~");
      if (supId) { ctx.session.supPage = Math.max(1, Number.parseInt(pg ?? "1", 10) || 1); await supplierProductsView(ctx, supId); }
      return;
    }
    case "sppage": {
      // Tick everything on the current page, keeping earlier ticks.
      const ids = await supplierPageIds(ctx, id);
      const cur = new Set(ctx.session.supSelected ?? []);
      const allOn = ids.length > 0 && ids.every((x) => cur.has(x));
      for (const x of ids) { if (allOn) cur.delete(x); else cur.add(x); }
      ctx.session.supSelected = [...cur].slice(0, 500);
      ctx.session.supFlash = allOn ? "✖️ Page cleared." : `☑️ Selected ${ids.length} on this page.`;
      return supplierProductsView(ctx, id);
    }
    case "spallsel": {
      const ids = await supplierProductIdsAll(id, ctx.session.supFilter ?? "all", 500, ctx.session.supSearch);
      const cur = new Set(ctx.session.supSelected ?? []);
      // Compare membership, not counts: ticks from another filter made the old
      // length check clear the selection when it should have extended it.
      const allOn = ids.length > 0 && ids.every((x) => cur.has(x));
      ctx.session.supSelected = allOn ? [] : ids;
      ctx.session.supFlash = allOn
        ? "✖️ Selection cleared."
        : `☑️ Selected ${ids.length}.${ids.length >= 500 ? " (capped at 500 — use the “every product” buttons for the whole catalogue.)" : ""}`;
      return supplierProductsView(ctx, id);
    }
    case "spclr":
      ctx.session.supSelected = [];
      ctx.session.supFlash = "✖️ Selection cleared.";
      return supplierProductsView(ctx, id);
    case "spask": {
      // Stage a destructive action so the view can render a confirmation.
      const [supId, act] = id.split("~");
      if (!supId) return;
      if ((ctx.session.supSelected ?? []).length === 0) {
        ctx.session.supFlash = "⚠️ Nothing selected.";
        return supplierProductsView(ctx, supId);
      }
      ctx.session.supConfirm = act;
      return supplierProductsView(ctx, supId);
    }
    case "spdo": {
      const [supId, action] = id.split("~");
      const act = action === "show" || action === "hide" || action === "delete" || action === "restore" ? action : null;
      if (!supId || !act) return;
      const ids = ctx.session.supSelected ?? [];
      if (ids.length === 0) {
        ctx.session.supFlash = "⚠️ Nothing selected.";
        return supplierProductsView(ctx, supId);
      }
      const n = await bulkSupplierProducts(supId, ids, act);
      ctx.session.supSelected = [];
      ctx.session.supFlash =
        act === "show" ? `👁 <b>${n} product(s) published</b> — live in your shop now.`
        : act === "hide" ? `🙈 <b>${n} product(s) hidden.</b> Sync won't put them back.`
        : act === "restore" ? `♻️ <b>${n} product(s) restored</b> — hidden, ready to publish.`
        : `🗑 <b>${n} product(s) deleted.</b> Orders keep their history; restore from the 🗑 tab.`;
      return supplierProductsView(ctx, supId);
    }
    case "sprestock": {
      const next = !(await getSupplierRestockAnnounce());
      await setSupplierRestockAnnounce(next);
      ctx.session.supFlash = next
        ? "📣 When a vendor adds stock to a live product, customers get a <b>“N new stock added”</b> post (max one per product every 3 h)."
        : "📣 Vendor restock posts are <b>off</b>.";
      return supplierProductsView(ctx, id);
    }
    case "spok": {
      // ✅ Approve & publish — from the new-product alert.
      const r = await approveSupplierProduct(id);
      await ctx.editMessageReplyMarkup().catch(() => undefined);
      if (!r.ok) { await ctx.reply("That product is no longer available to approve."); return; }
      const ann = r.inStock ? await announceProduct(id, { createdById: "bot-admin", force: true }).catch(() => ({ announced: false, targets: 0 })) : { announced: false, targets: 0 };
      await ctx.reply(
        r.inStock
          ? `➕ <b>${escapeHtml(r.name ?? "Product")}</b> added to your shop and live.${ann.announced ? ` 📣 Announced to ${ann.targets ?? 0} customers.` : ""}`
          : `➕ <b>${escapeHtml(r.name ?? "Product")}</b> added — out of stock at the vendor right now, it goes live by itself when they restock.`,
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("⚙️ Open product", cb("adm", "prod", id)) },
      );
      return;
    }
    case "spno": {
      const r = await rejectSupplierProduct(id);
      await ctx.editMessageReplyMarkup().catch(() => undefined);
      await ctx.reply(r.ok ? `🗑 <b>${escapeHtml(r.name ?? "Product")}</b> ignored — not added, and sync won't offer it again. (Restore from 📂 Supplier products → 🗑 tab.)` : "That product is no longer there.", { parse_mode: "HTML" });
      return;
    }
    case "pbulkann": {
      const r = await announceBulkDiscount(id, { createdById: "bot-admin" }).catch(() => ({ announced: false, targets: 0 }));
      flash(ctx, r.announced ? `🔥 Bulk deal announced to <b>${r.targets ?? 0}</b> customers.` : "⚠️ Nothing to announce — set 📦 Bulk discounts first (and the product must be shown).");
      return productView(ctx, id);
    }
    case "prestock": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_restock_qty";
      await askStep(ctx, "📣 How many units were added? Send a number (e.g. <code>50</code>) — customers get “📣 50 new stock added for …” with the live stock and any bulk discount.");
      return;
    }
    case "spnewvis": {
      const next = !(await getSupplierNewVisible(id));
      await setSupplierNewVisible(id, next);
      ctx.session.supFlash = next
        ? "🆕 New synced products will now go <b>straight into the shop</b>."
        : "🆕 New synced products will now arrive <b>hidden</b>.";
      return supplierProductsView(ctx, id);
    }
    case "spall": {
      const [supId, act] = id.split("~");
      if (!supId) return;
      const a = act === "show" || act === "hide" || act === "restore" ? act : null;
      if (!a) return;
      const n = await bulkAllSupplierProducts(supId, a);
      ctx.session.supSelected = [];
      ctx.session.supFlash =
        a === "show" ? `👁 <b>${n} product(s) published.</b>`
        : a === "hide" ? `🙈 <b>${n} product(s) hidden.</b>`
        : `♻️ <b>${n} product(s) restored</b> — hidden, ready to publish.`;
      return supplierProductsView(ctx, supId);
    }
    case "sptog": {
      const [supId, idxRaw] = id.split("~");
      if (!supId || idxRaw === undefined) return;
      const idx = Number.parseInt(idxRaw, 10);
      if (!Number.isInteger(idx) || idx < 0) return;
      // Resolve the row index against the page as it is RIGHT NOW, so a list that
      // shifted under the admin can't flip the wrong product.
      const page = await listSupplierProducts(supId, {
        page: ctx.session.supPage ?? 1,
        pageSize: SUP_PAGE_SIZE,
        only: ctx.session.supFilter ?? "all",
        ...(ctx.session.supSearch ? { search: ctx.session.supSearch } : {}),
      });
      const row = page.items[idx];
      if (!row) {
        ctx.session.supFlash = "⚠️ That list moved on — refreshed it for you.";
        return supplierProductsView(ctx, supId);
      }
      if (ctx.session.supMode === "quick") {
        // One-by-one. On the deleted tab the meaningful single action is restore;
        // it previously fell through to ticking a checkbox that was neither
        // visible nor usable, because quick mode hides the bulk action buttons.
        if (ctx.session.supFilter === "deleted") {
          await bulkSupplierProducts(supId, [row.id], "restore");
          ctx.session.supFlash = `♻️ <b>${escapeHtml(row.name.slice(0, 40))}</b> restored — hidden, ready to publish.`;
          return supplierProductsView(ctx, supId);
        }
        if (ctx.session.supFilter === "new") {
          const a = await approveSupplierProduct(row.id);
          ctx.session.supFlash = a.ok
            ? `➕ <b>${escapeHtml(row.name.slice(0, 40))}</b> added to your shop${a.inStock ? "" : " — out of stock at the vendor, it goes live when they restock"}.`
            : "⚠️ That product is no longer available.";
          return supplierProductsView(ctx, supId);
        }
        const makeVisible = !row.visible;
        await bulkSupplierProducts(supId, [row.id], makeVisible ? "show" : "hide");
        ctx.session.supFlash = `${makeVisible ? "👁" : "🙈"} <b>${escapeHtml(row.name.slice(0, 40))}</b> ${makeVisible ? "published" : "hidden"}.`;
        return supplierProductsView(ctx, supId);
      }
      // Bulk mode: ticks a checkbox — it does not flip visibility on its own.
      const cur = new Set(ctx.session.supSelected ?? []);
      if (cur.has(row.id)) cur.delete(row.id); else cur.add(row.id);
      ctx.session.supSelected = [...cur].slice(0, 500);
      return supplierProductsView(ctx, supId);
    }
    case "supsync": {
      inBackground(ctx, "<b>Syncing catalog…</b>", async () => {
        const r = await syncSupplierProducts(id);
        const back = new InlineKeyboard().text("◀️ Suppliers", cb("adm", "sups"));
        if (r.busy) return { text: "⏳ A sync is already running for this supplier — it will finish on its own. Tapping 🔄 again won't speed it up.", kb: back };
        if (r.empty) {
          const t = await testSupplier(id).catch(() => null);
          return { text: `ℹ️ <b>Nothing imported</b> — the supplier returned no products.\n\n${t ? escapeHtml(t.detail.slice(0, 900)) : "Usually the base URL or key is wrong."}`, kb: supFixKb(id) };
        }
        const kb = new InlineKeyboard()
          .add(sbtn(r.added > 0 ? `🆕 ${r.added} new — add the ones you want` : "📂 Supplier products", cb("adm", r.added > 0 ? "supnew" : "supprods", id), "success")).row()
          .text("◀️ Suppliers", cb("adm", "sups"));
        return {
          text: [
            "✅ <b>Sync complete</b>",
            "",
            `• ➕ ${r.added} added`,
            `• ♻️ ${r.updated} updated`,
            r.unchanged ? `• ✔️ ${r.unchanged} already up to date` : "",
            r.skipped > 0 ? `• 🗑 ${r.skipped} skipped (you deleted these)` : "",
            r.failed > 0 ? `• ⚠️ ${r.failed} could not be imported — see 🩺 Logs → Supplier` : "",
            "",
            r.added > 0
              ? "The new products are <b>hidden</b> until you approve them — you got an alert for each with ✅ Approve / 🗑 Reject, or pick them in the review list."
              : "Nothing new this time.",
          ].filter(Boolean).join("\n"),
          kb,
        };
      });
      return;
    }
    case "supauto": {
      inBackground(ctx, "<b>Looking for this supplier's documentation…</b>", async () => {
        const r = await autoFetchSupplierDocs(id);
        return { text: r.detail, kb: new InlineKeyboard().text("🔄 Sync now", cb("adm", "supsync", id)).text("◀️ Suppliers", cb("adm", "sups")) };
      });
      return;
    }
    case "supdiag": {
      inBackground(ctx, "<b>Diagnosing the connection…</b>", async () => {
        const r = await diagnoseSupplier(id);
        return { text: `${r.ok ? "✅" : "🔍"} ${escapeHtml(r.detail)}`, kb: r.ok ? new InlineKeyboard().text("🔄 Sync now", cb("adm", "supsync", id)).text("◀️ Suppliers", cb("adm", "sups")) : supFixKb(id) };
      });
      return;
    }
    case "supdocs": {
      ctx.session.supTarget = id;
      ctx.session.awaiting = "admin_sup_docs";
      await askStep(ctx, [
        "📄 <b>Read the supplier's API docs</b>",
        "",
        "Paste either:",
        "• the <b>link</b> to their API documentation, or",
        "• the <b>documentation text</b> itself (copy/paste is fine)",
        "",
        "I'll work out their base URL, auth header, product/order endpoints and field names, save it, then run a live check.",
      ].join("\n"));
      return;
    }
    case "suptest": {
      inBackground(ctx, "<b>Testing the connection…</b>", async () => {
        const r = await testSupplier(id);
        return r.ok
          ? { text: `✅ ${escapeHtml(r.detail)}`, kb: new InlineKeyboard().text("🔄 Sync now", cb("adm", "supsync", id)).text("◀️ Suppliers", cb("adm", "sups")) }
          : { text: `❌ ${escapeHtml(r.detail)}`, kb: supFixKb(id) };
      });
      return;
    }
    case "suprm": {
      // Ask what happens to their products FIRST — deleting the vendor silently
      // used to leave them on sale, unfulfillable, pointing at a dead supplier.
      const c = await countSupplierProducts(id);
      const kb = new InlineKeyboard();
      if (c.total > 0) {
        kb.add(sbtn(`🗑 Remove vendor + delete ${c.total} product(s)`, cb("adm", "suprmx", `${id}~delete`), "danger")).row();
        kb.add(sbtn(`🙈 Remove vendor + hide ${c.total} product(s)`, cb("adm", "suprmx", `${id}~hide`), "primary")).row();
        kb.add(sbtn("📦 Remove vendor, keep products on sale", cb("adm", "suprmx", `${id}~keep`), "primary")).row();
      } else {
        kb.add(sbtn("🗑 Remove vendor", cb("adm", "suprmx", `${id}~delete`), "danger")).row();
      }
      kb.text("✖️ Cancel", cb("adm", "sups"));
      await show(ctx, [
        "🗑 <b>Remove this vendor?</b>",
        "",
        c.total > 0
          ? `They brought in <b>${c.total} product(s)</b>, <b>${c.visible}</b> currently on sale.`
          : "They have no products in your shop.",
        "",
        c.total > 0
          ? [
              "Pick what happens to them:",
              "",
              "🗑 <b>Delete</b> — removed from the shop. Existing orders keep their full history, so nothing is lost.",
              "🙈 <b>Hide</b> — kept but pulled from sale, in case you re-add the vendor.",
              "📦 <b>Keep on sale</b> — they stay listed as manual products. <i>You will have to fulfil them by hand, because the supplier link is gone.</i>",
            ].join("\n")
          : "",
      ].filter(Boolean).join("\n"), kb, true);
      return;
    }
    case "suprmx": {
      const [supId, mode] = id.split("~");
      const m = mode === "hide" || mode === "keep" || mode === "delete" ? mode : "delete";
      if (!supId) return;
      const r = await removeSupplier(supId, m);
      await ctx.answerCallbackQuery().catch(() => undefined);
      await ctx.reply(
        m === "delete" ? `🗑 Vendor removed and ${r.affected} product(s) taken out of the shop.`
        : m === "hide" ? `🗑 Vendor removed. ${r.affected} product(s) hidden and unlinked.`
        : `🗑 Vendor removed. ${r.affected} product(s) stay on sale as manual products — you fulfil those by hand now.`,
      );
      return suppliersView(ctx);
    }
    case "supbuy": {
      const r = await fulfillFromSupplier(id);
      await ctx.reply(r.ok ? "🤖 Bought from supplier and delivered to the customer. ✅" : `❌ Supplier fulfilment failed (${r.reason ?? "error"}). Deliver manually or check the supplier.`);
      return;
    }
    case "dm":
      ctx.session.dmTarget = id;
      ctx.session.awaiting = "admin_dm_reply";
      await askStep(ctx, "↩️ Type your reply — it will be sent to the customer as a Support message:");
      return;
    case "emoji": return emojiRegistryView(ctx);
    case "uilabels": return uiLabelsView(ctx);
    case "uilabeladd":
      ctx.session.awaiting = "admin_ui_label";
      await askStep(ctx, [
        "✏️ <b>Rename buttons</b>",
        "",
        "Send the button exactly as customers see it, then <code>=&gt;</code>, then the new name. One per line:",
        "<code>◀️ Back =&gt; ⬅️ Go back</code>",
        "<code>🔍 Search products =&gt; 🔎 Find a product</code>",
        "<code>⚡ Buy now =&gt; 🛒 Order now</code>",
        "",
        "Emoji in the new name turn premium by themselves once set in 🎯 Fix icons. Send <code>Old label =&gt; -</code> to undo one.",
      ].join("\n"));
      return;
    case "uilabelrm": {
      const labels = await getUiLabels();
      const k = Object.keys(labels)[Number.parseInt(id, 10)];
      if (k) await setUiLabel(k, null);
      flash(ctx, "↩️ Back to the original name.");
      return uiLabelsView(ctx);
    }
    case "delnote": {
      const cur = (await getDeliveryInstructions()).trim();
      ctx.session.awaiting = "admin_delivery_note";
      await askStep(ctx, [
        "📋 <b>Post-delivery instructions</b>",
        "This message is sent to the customer after <b>every</b> order delivery (all products).",
        cur ? `\nCurrent:\n${cur}` : "\nNone set yet.",
        "\nSend the new instructions (premium emoji OK), or send <code>-</code> to clear.",
      ].join("\n"));
      return;
    }
    case "emojiadd":
      ctx.session.awaiting = "admin_emoji_capture";
      await askStep(ctx, "🎨 Send <b>one premium emoji</b> (from your Telegram Premium keyboard). I'll capture it.");
      return;
    case "emojiauto":
      await setAutoEmojiConfig({ enabled: id === "1" });
      return emojiRegistryView(ctx);
    case "emojifix":
      return emojiFixView(ctx, Number.parseInt(id || "0", 10) || 0);
    case "emojiset": {
      const idx = Number.parseInt(id, 10);
      const g = BOT_UI_GLYPHS[idx];
      if (g === undefined) return emojiFixView(ctx, 0);
      ctx.session.emojiFixIdx = idx;
      ctx.session.awaiting = "admin_emoji_fix";
      await ctx.reply([
        `🎯 <b>${g} ${escapeHtml(UI_GLYPH_LABELS[g] ?? "")}</b>`,
        "",
        "Send <b>one premium emoji</b> to use for this icon everywhere (buttons, screens, posts).",
        `Tip: open the emoji keyboard and search <b>${escapeHtml((UI_GLYPH_LABELS[g] ?? "").split(" ")[0]!.toLowerCase())}</b>, then pick an animated premium one.`,
      ].join("\n"), {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard()
          .text(`▫️ Keep ${g} plain`, cb("adm", "emojiplain", String(idx))).row()
          .text("◀️ Back to icons", cb("adm", "emojifix", String(Math.floor(idx / FIX_PAGE)))),
      });
      return;
    }
    case "emojiplain": {
      const idx = Number.parseInt(id, 10);
      const g = BOT_UI_GLYPHS[idx];
      ctx.session.awaiting = null;
      if (g === undefined) return emojiFixView(ctx, 0);
      await setUiEmoji(uiEmojiName(g), g, PLAIN);
      invalidatePremiumGlyphMap();
      setDynamicEmojis(await getCustomEmojiRegistry());
      flash(ctx, `▫️ ${g} is plain now.`);
      return emojiFixView(ctx, Math.floor(idx / FIX_PAGE));
    }
    case "emojiclean": {
      const n = await pruneCustomEmojiEntries(["pack_", "auto_"]);
      await setAutoEmojiConfig({ learn: false });
      invalidatePremiumGlyphMap();
      setDynamicEmojis(await getCustomEmojiRegistry());
      flash(ctx, `🧹 Removed <b>${n}</b> auto-added emoji and stopped using emoji from product descriptions. Your named and hand-picked icons stay. Now use 🎯 Fix icons to choose the right ones.`);
      return emojiRegistryView(ctx);
    }
    case "emojilearn":
      await setAutoEmojiConfig({ learn: id === "1" });
      return emojiRegistryView(ctx);
    case "emojipack":
      ctx.session.awaiting = "admin_emoji_pack";
      await askStep(ctx, "📦 Send a <b>premium emoji pack link</b> — e.g. <code>https://t.me/addemoji/PackName</code> (open any premium emoji → tap the pack name → Share → copy link). You can send several links, one per line.");
      return;
    case "emojibulk":
      ctx.session.awaiting = "admin_emoji_bulk";
      await askStep(ctx, "📥 Send <b>one message with all the premium emoji</b> you want to use (from your Premium keyboard or copied from any message). Each one replaces its plain version everywhere.");
      return;
    case "emojirm":
      await removeCustomEmojiEntry(id);
      invalidatePremiumGlyphMap();
      setDynamicEmojis(await getCustomEmojiRegistry());
      flash(ctx, `✖️ Removed <b>${escapeHtml(id)}</b>.`);
      return emojiRegistryView(ctx);
    case "bnpl":
      ctx.session.awaiting = "admin_bnpl";
      await askStep(ctx, "🕒 Set a customer's <b>Pay Later (BNPL) limit</b>.\nSend: <code>&lt;@user or id&gt; &lt;amount&gt;</code> in their currency.\nExample: <code>@john 50</code> (or <code>0</code> to disable).");
      return;
    case "refrates": return refRatesView(ctx);
    case "refmile": return refMilestoneView(ctx);
    case "refmonths":
      ctx.session.awaiting = "admin_ref_months";
      await askStep(ctx, "⏳ For how many <b>months</b> after a friend's first purchase should the referrer keep earning repeat commission? Send a number (e.g. <code>6</code>), or <code>0</code> for lifetime.");
      return;
    case "camp": return campaignsView(ctx, id === "g" ? "g" : "c");
    case "campwhy": {
      const t = (await campaignTemplates()).find((x) => x.key === id);
      await ctx.answerCallbackQuery({ text: t?.unavailable ?? "Not available right now.", show_alert: true }).catch(() => undefined);
      return;
    }
    case "campprev": {
      const target = args[1] === "g" ? "g" : "c";
      const t = (await campaignTemplates()).find((x) => x.key === id);
      if (!t) { flash(ctx, "That template is gone."); return campaignsView(ctx, target); }
      const kb = new InlineKeyboard();
      if (t.button) kb.url(t.button.text, t.button.url).row();
      kb.add(sbtn(target === "g" ? "📢 Post to groups now" : "📣 Send to all customers now", cb("adm", "campsend", t.key, target), "success")).row()
        .text("🗑 Close preview", cb("adm", "campclose"));
      await ctx.reply(`👁 <i>Preview — this is what customers will see:</i>\n\n${t.html}`, { parse_mode: "HTML", reply_markup: kb, link_preview_options: { is_disabled: true } });
      return;
    }
    case "campclose": await ctx.deleteMessage().catch(() => undefined); return;
    case "campsend": {
      const target = args[1] === "g" ? "groups" : "customers";
      const r = await sendCampaign(id, target, String(ctx.from?.id ?? "admin"));
      if (ctx.callbackQuery?.message && "text" in ctx.callbackQuery.message && ctx.callbackQuery.message.text?.startsWith("👁")) {
        await ctx.deleteMessage().catch(() => undefined);
        await ctx.reply(r.ok ? `📣 Sent to <b>${r.targets}</b> ${target === "groups" ? "group(s)/channel(s)" : "customers"}. 🎉` : `⚠️ ${escapeHtml(r.reason ?? "Couldn't send.")}`, { parse_mode: "HTML" });
        return;
      }
      flash(ctx, r.ok ? `📣 Sent to <b>${r.targets}</b> ${target === "groups" ? "group(s)/channel(s)" : "customers"}. 🎉` : `⚠️ ${escapeHtml(r.reason ?? "Couldn't send.")}`);
      return campaignsView(ctx, target === "groups" ? "g" : "c");
    }
    case "refmileon": await setMilestoneConfig({ enabled: id === "1" }); return refMilestoneView(ctx);
    case "refmilemode": {
      const cur = (await milestoneDashboard()).cfg;
      await setMilestoneConfig({ mode: cur.mode === "purchased" ? "invited" : "purchased" });
      return refMilestoneView(ctx);
    }
    case "refmilerep": {
      const cur = (await milestoneDashboard()).cfg;
      await setMilestoneConfig({ repeatLast: !cur.repeatLast });
      return refMilestoneView(ctx);
    }
    case "refmilerm": await removeMilestoneTier(Number(id)); return refMilestoneView(ctx);
    case "refmilereset":
      await setMilestoneConfig({ startedAt: new Date().toISOString() });
      flash(ctx, "🔄 The ladder now counts only friends who join from today.");
      return refMilestoneView(ctx);
    case "refmileadd":
      ctx.session.awaiting = "admin_refmile_add";
      await askStep(ctx, "🏆 Send <b>&lt;friends&gt; &lt;cashback USD&gt;</b>, e.g. <code>10 0.5</code> = after 10 referrals, $0.50 cashback.\nSend several lines to add several tiers at once.");
      return;
    case "refmilerun": {
      const n = await runReferralMilestones();
      flash(ctx, n > 0 ? `✅ Paid <b>${n}</b> milestone reward${n === 1 ? "" : "s"}.` : "Nothing due — every reached milestone is already paid.");
      return refMilestoneView(ctx);
    }
    case "refset":
      ctx.session.awaiting = id === "repeat" ? "admin_ref_repeat" : "admin_ref_first";
      await askStep(ctx, `🎁 Send the new <b>${id === "repeat" ? "repeat" : "first-purchase"}</b> referral reward percentage (e.g. <code>${id === "repeat" ? "2" : "5"}</code>). Send <code>0</code> to disable.`);
      return;
    case "refund": {
      const r = await adminRefundOrder(id, ctx.user.id); // a User.id: it lands in AuditLog.actorId (FK)
      if (r.ok) await ctx.reply(r.refundedMinor ? `↩️ Refunded ${fmt(r.refundedMinor, r.currency ?? "USD")} to the customer's wallet.` : "↩️ Order marked refunded (nothing was paid).");
      else await ctx.reply(r.reason === "ALREADY" ? "Already refunded/cancelled." : "Order not found.");
      return orderView(ctx, id);
    }
    case "replace": return replaceItemsView(ctx, id);
    case "repl": {
      const r = await adminReplaceOrderItem(id);
      if (r.ok) await ctx.reply("🔄 Replacement delivered to the customer from stock. ✅");
      else await ctx.reply(r.reason === "NO_STOCK" ? "❌ No stock available to replace with. Add stock keys first." : r.reason === "NOT_AUTOMATIC" ? "This item isn't an auto-delivery product." : "Item not found.");
      return;
    }
    case "logoutall": {
      const redis = getRedis();
      const members = await redis.smembers(BOT_ADMIN_MEMBERS_KEY);
      for (const m of members) await redis.del(sessionKey(m));
      await redis.del(BOT_ADMIN_MEMBERS_KEY);
      // The permanent admin keeps receiving owner alerts — "Logout All never touches it".
      const always = await getAlwaysAdminId();
      if (always) await redis.sadd(BOT_ADMIN_MEMBERS_KEY, always).catch(() => undefined);
      await show(ctx, "🚪 Logged out of the admin panel on <b>all</b> devices.", new InlineKeyboard(), true);
      return;
    }
    case "stats": return statsView(ctx);
    case "orders": return ordersView(ctx, true);
    case "recent": return ordersView(ctx, false);
    case "ord": return orderView(ctx, id);
    case "odel": return orderDeliveriesView(ctx, id);
    case "hidesold": {
      const on = await getHideSoldOut();
      const kb = new InlineKeyboard()
        .add(sbtn(on ? "\u{1F441} Show them in the shop" : "\u{1F648} Hide them from the shop", cb("adm", "hidesoldset", on ? "0" : "1"), on ? "primary" : "success")).row()
        .text("\u25C0\uFE0F Back", cb("adm", "m_content"));
      await show(ctx, [
        "\u{1F634} <b>Sold-out products</b>",
        "",
        on
          ? "\u{1F648} <b>Hidden</b> \u2014 a product disappears from the shop the moment its stock hits 0, and comes back by itself when you add stock."
          : "\u{1F441} <b>Shown</b> \u2014 sold-out products stay on the shelves marked \u274C.",
        "",
        "<i>Either way customers can open the \u{1F634} Sold out list from the shop and tap \u{1F514} Notify me, so nothing is lost by hiding them.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "hidesoldset": {
      await setHideSoldOut(id === "1");
      await ctx.answerCallbackQuery({ text: id === "1" ? "Hidden from the shop" : "Shown in the shop" }).catch(() => undefined);
      return handleAdminCallback(ctx, "hidesold", []);
    }
    case "stockyes": {
      const pend = ctx.session.pendingStock;
      ctx.session.pendingStock = undefined;
      if (!pend) { await ctx.reply("That request expired — paste the stock again."); return; }
      let lines: string[] = [];
      try { lines = JSON.parse(decryptSecret(pend.enc, loadConfig().ENCRYPTION_MASTER_KEY)) as string[]; } catch { lines = []; }
      if (lines.length === 0) { await ctx.reply("Couldn't read that batch — paste the stock again."); return; }
      const f = await addStock(pend.variantId, lines, { force: true, actorLabel: String(ctx.from?.id ?? "bot-admin") });
      const u = f.type === "DIGITAL_ACCOUNT" ? "account" : "key";
      await ctx.reply(
        f.relisted > 0
          ? `♻️ Put <b>${f.relisted}</b> ${u}(s) back on sale. Recorded in the audit log.`
          : `Nothing changed — those ${u}(s) could not be re-listed.`,
        { parse_mode: "HTML" },
      );
      return;
    }
    case "stockno":
      ctx.session.pendingStock = undefined;
      await ctx.reply("👍 Left them out — nothing was changed.");
      return;
    case "osearch":
      ctx.session.awaiting = "admin_order_search";
      await askStep(ctx, [
        "🔎 <b>Find an order</b>",
        "",
        "Send any one of:",
        "• order number — <code>GIS-2026-000123</code> (or just <code>000123</code>)",
        "• the customer — <code>@username</code> or their Telegram ID",
        "• a product name — <code>netflix</code>",
      ].join("\n"));
      return;
    case "prods": return productsView(ctx, id ? Number.parseInt(id, 10) || 1 : 1);
    case "prodsrch":
      ctx.session.awaiting = "admin_prod_search";
      await askStep(ctx, "🔎 Send part of the product name to search:");
      return;
    case "prodsclr":
      ctx.session.prodSearch = undefined;
      return productsView(ctx, 1);
    case "prod": return productView(ctx, id);
    case "pprice":
      ctx.session.admProductId = id;
      ctx.session.pubUsdMinor = undefined;
      ctx.session.awaiting = "admin_pubprice_usd";
      await askStep(ctx, "💵 New <b>USD</b> price for everyone (applies to all variants), e.g. <code>9.99</code>. Send <code>0</code> to skip USD.");
      return;
    case "cprice": return customPriceView(ctx, id);
    case "pbtn":
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_btntext";
      await askStep(ctx, "🎨 Send the <b>Buy button label</b> for this product (e.g. <code>⚡ Get Now</code>). Send <code>-</code> to keep the default.");
      return;
    case "pbtncol": {
      const [pid, style] = id.split("~");
      if (pid && style) { await setProductButton(pid, null, style === "default" ? null : style); await ctx.reply(`🎨 Button colour set to <b>${style}</b>.`, { parse_mode: "HTML" }); await productView(ctx, pid); }
      return;
    }
    case "pmode": {
      const cur = (await getProductBriefById(id))?.fulfillmentMode ?? "AUTOMATIC";
      const next = cur === "MANUAL" ? "AUTOMATIC" : "MANUAL";
      await setProductFulfillmentMode(id, next);
      flash(ctx, `⚙️ Delivery mode set to <b>${next}</b>.`);
      return productView(ctx, id);
    }
    case "ppw": {
      const cur = (await getProductBriefById(id))?.allowPwChange ?? false;
      await setProductPasswordChange(id, !cur);
      flash(ctx, !cur ? "🔓 Customers can now change this account's password." : "🔒 Customers are told not to change this account's password.");
      return productView(ctx, id);
    }
    case "preuse": {
      const cur = await getProductReusableSecret(id);
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_reuse";
      await askStep(ctx, [
        "♾ <b>Same link for everyone</b>",
        "",
        "Send the value EVERY buyer should receive — a redemption link, invite link or coupon code.",
        "",
        "While this is set the product is <b>never out of stock</b> and no keys are consumed.",
        cur ? `\nCurrently: <code>${escapeHtml(cur)}</code>` : "",
        "\nSend <code>-</code> to turn it off and go back to normal stock.",
      ].join("\n"));
      return;
    }
    case "pmanqty": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_manqty";
      await askStep(ctx, [
        "🔢 <b>Quantity for this product</b>",
        "",
        "Send a number (e.g. <code>137</code>) — it counts down with each sale and shows sold out at 0.",
        "If it is MORE than before, customers get “📣 N new stock added for …” automatically (product must be shown).",
        "For a supplier product, customers see the lower of this and the vendor's stock.",
        "",
        "Send <code>-</code> for <b>unlimited</b> (supplier products: back to the vendor's stock).",
      ].join("\n"));
      return;
    }
    case "preuseqty": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_reuseqty";
      await askStep(ctx, [
        "🔢 <b>How many times can this link be sold?</b>",
        "",
        "Send a number (e.g. <code>50</code>) — it counts down with each sale and the product goes out of stock at 0.",
        "",
        "Send <code>-</code> for <b>unlimited</b> (never runs out).",
      ].join("\n"));
      return;
    }
    case "pauto": {
      const a = await getAutoPromo();
      const on = a.productIds.includes(id);
      const ids = on ? a.productIds.filter((x) => x !== id) : [...a.productIds, id];
      await setAutoPromo({ productIds: ids });
      flash(ctx, on
        ? "🚫 Removed from Auto-Promo — it won't be posted automatically."
        : `✅ Added to Auto-Promo${a.enabled ? ` — it will be posted with a rotating style every ${a.everyHours}h.` : ".\n\n⚠️ Auto-Promo is currently OFF. Turn it on in Marketing → 🤖 Auto-Promo."}`);
      return productView(ctx, id);
    }
    case "pwar": {
      const b = await getProductBriefById(id);
      const cur = b?.warranty ?? false;
      await setProductWarranty(id, !cur);
      flash(ctx, !cur ? "🛡 Warranty is ON — buyers can request a replacement for this product." : "🚫 Warranty is OFF — replacement requests will be refused for this product.");
      return productView(ctx, id);
    }
    case "pwardays":
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_warrantydays";
      await askStep(ctx, DURATION_PROMPT("⏱ Send the <b>replacement window</b>"));
      return;
    case "pvalid": {
      // Validity lives on the variant, so a "1 Month" and a "3 Months" variant
      // of the same product can expire differently. One variant → skip the picker.
      const vs = await listVariantsBrief(id);
      if (vs.length === 0) { await ctx.reply("No variants on this product."); return productView(ctx, id); }
      // Remembered for BOTH branches: pvaldo only carries the variant id, so
      // without this the "back to the product" step at the end of the flow used
      // whatever product was left in the session from some earlier screen.
      ctx.session.admProductId = id;
      if (vs.length === 1) {
        ctx.session.admVariantId = vs[0]!.id;
        ctx.session.awaiting = "admin_variant_validity";
        await askStep(ctx, DURATION_PROMPT("⏳ Send how long the delivered key/account stays <b>valid</b>"));
        return;
      }
      const kb = new InlineKeyboard();
      for (const v of vs) kb.text(`${v.name} · ${formatDuration(v.validityHours)}`, cb("adm", "pvaldo", v.id)).row();
      kb.text("◀️ Back", cb("adm", "prod", id));
      await show(ctx, [
        "⏳ <b>Validity of what is delivered</b>",
        "",
        "Pick a variant. Validity starts when the item is delivered.",
        "<i>A key that carries its own expiry date from the supplier keeps that date — this only applies when it has none.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "pvaldo":
      ctx.session.admVariantId = id;
      ctx.session.awaiting = "admin_variant_validity";
      await askStep(ctx, DURATION_PROMPT("⏳ Send how long the delivered key/account stays <b>valid</b>"));
      return;
    case "pcost": {
      // Cost lives on the variant; most products have one, so skip the picker.
      const vs = await listVariantsBrief(id);
      if (vs.length === 1) {
        ctx.session.admVariantId = vs[0]!.id;
        ctx.session.awaiting = "admin_variant_cost";
        await askStep(ctx, "💰 Send what <b>you pay</b> per unit in <b>USD</b> (e.g. <code>1.80</code>), or <code>-</code> to clear it:");
        return;
      }
      const kb = new InlineKeyboard();
      for (const v of vs) kb.text(`${v.name}${v.defaultCostMinor !== null ? ` · $${(v.defaultCostMinor / 100).toFixed(2)}` : " · no cost set"}`, cb("adm", "vcost", v.id)).row();
      kb.text("◀️ Back", cb("adm", "prod", id));
      await show(ctx, vs.length ? "💰 Pick a variant to set your cost on:" : "No variants on this product.", kb, true);
      return;
    }
    case "rstmt": return resellerStmtView(ctx);
    case "rstmtnow": {
      await ctx.answerCallbackQuery({ text: "Sending…" }).catch(() => undefined);
      const r = await sendResellerStatements();
      await ctx.reply(`📊 Sent <b>${r.sent}</b> statement(s).${r.skipped > 0 ? ` ${r.skipped} skipped (no orders in the last 24h).` : ""}`, { parse_mode: "HTML" });
      return resellerStmtView(ctx);
    }
    case "twofa": return twoFaView(ctx);
    case "twofaon": {
      const started = await beginAdminTotp();
      if ("error" in started) {
        await ctx.answerCallbackQuery({ text: "2FA is already on — turn it off with a code first.", show_alert: true }).catch(() => undefined);
        return twoFaView(ctx);
      }
      const { secret, uri } = started;
      await ctx.answerCallbackQuery().catch(() => undefined);
      const png = await QRCode.toBuffer(uri, { width: 340, margin: 1 });
      ctx.session.awaiting = "admin_totp_confirm";
      await ctx.replyWithPhoto(new InputFile(png, "2fa.png"), {
        caption: [
          "🔒 <b>Set up two-factor login</b>",
          "",
          "1. Open Google Authenticator (or any TOTP app)",
          "2. Scan this QR — or add the key by hand:",
          `<code>${secret}</code>`,
          "3. Send me the 6-digit code it shows",
          "",
          "⚠️ <b>It is not switched on until you send a working code</b>, so you cannot lock yourself out by accident. Save that key somewhere safe — if you lose your phone it is the only way back in.",
        ].join("\n"),
        parse_mode: "HTML",
      });
      return;
    }
    case "twofaoff":
      ctx.session.awaiting = "admin_totp_disable";
      await askStep(ctx, "🔓 Send your current <b>6-digit code</b> to switch 2FA off:");
      return;
    case "fin": return profitView(ctx, Math.max(1, Number.parseInt(id || "30", 10) || 30));
    case "recon": return reconView(ctx);
    case "thin": return thinMarginView(ctx);
    case "marginfl":
      ctx.session.awaiting = "admin_margin_floor";
      await askStep(ctx, `🎯 Send your <b>minimum margin</b> as a percentage (e.g. <code>15</code>). Anything below it gets flagged. Current: <b>${((await getMarginFloorBp()) / 100).toFixed(1)}%</b>`);
      return;
    case "qual": return qualityView(ctx);
    case "qualtog": {
      const cfg = await getQualityConfig();
      const next = await saveQualityConfig({ autoPause: !cfg.autoPause });
      await ctx.answerCallbackQuery({ text: next.autoPause ? "Auto-pause ON" : "Auto-pause OFF" }).catch(() => undefined);
      return qualityView(ctx);
    }
    case "qualthr":
      ctx.session.awaiting = "admin_qual_threshold";
      await askStep(ctx, "📉 Send the <b>complaint rate</b> that counts as bad, as a percentage (e.g. <code>25</code>):");
      return;
    case "recov": return recoveryView(ctx);
    case "recovtog": {
      const cfg = await getRecoveryConfig();
      const next = await saveRecoveryConfig({ enabled: !cfg.enabled });
      await ctx.answerCallbackQuery({ text: next.enabled ? "Reminders ON" : "Reminders OFF" }).catch(() => undefined);
      return recoveryView(ctx);
    }
    case "recovmin":
      ctx.session.awaiting = "admin_recov_minutes";
      await askStep(ctx, "⏱ Send how many <b>minutes</b> to wait before reminding someone (e.g. <code>20</code>):");
      return;
    case "vcost":
      ctx.session.admVariantId = id;
      ctx.session.awaiting = "admin_variant_cost";
      await askStep(ctx, "💰 Send what <b>you pay</b> per unit in <b>USD</b> (e.g. <code>1.80</code>), or <code>-</code> to clear it:");
      return;
    case "cats": return categoriesAdminView(ctx);
    case "cathome": {
      const list = await toggleShopHomeCategory(id);
      flash(ctx, list.includes(id) ? "🏠 Shown at the top of the shop." : "🏠 Removed from the top of the shop.");
      return categoriesAdminView(ctx);
    }
    case "shoplayout": return shopLayoutView(ctx);
    case "shoplp":
      ctx.session.catListFor = "shop";
      ctx.session.catListPage = Number(id) || 1;
      return shopLayoutView(ctx);
    case "catlp":
      ctx.session.catListFor = "cats";
      ctx.session.catListPage = Number(id) || 1;
      return categoriesAdminView(ctx);
    case "catls":
      ctx.session.catListFor = id === "shop" ? "shop" : "cats";
      ctx.session.awaiting = "admin_catlist_search";
      await askStep(ctx, "🔎 Send part of a <b>category name</b> to find it:");
      return;
    case "catlsclr":
      ctx.session.catListSearch = undefined;
      ctx.session.catListPage = 1;
      return id === "shop" ? shopLayoutView(ctx) : categoriesAdminView(ctx);
    case "pcatpg":
      await ctx.editMessageReplyMarkup({ reply_markup: await categoryPickKb(Number(id) || 1) }).catch(() => undefined);
      return;
    case "shoptg": {
      const list = await toggleShopHomeCategory(id);
      flash(ctx, list.includes(id) ? "✅ Shown at the top of the shop." : "▫️ Removed from the top of the shop.");
      return shopLayoutView(ctx);
    }
    case "catnew":
      ctx.session.awaiting = "admin_cat_new";
      await askStep(ctx, "🗂 Send the <b>category name</b> (e.g. <code>Streaming</code>, <code>AI Tools</code>):");
      return;
    case "catpick": {
      // Open the bulk categoriser targeting this category.
      ctx.session.catTarget = id;
      ctx.session.catSelected = [];
      ctx.session.catPage = 1;
      ctx.session.catFilter = "none";
      return categoriseView(ctx);
    }
    case "catfil": {
      ctx.session.catFilter = id || "all";
      ctx.session.catPage = 1;
      return categoriseView(ctx);
    }
    case "catpg":
      ctx.session.catPage = Math.max(1, Number.parseInt(id || "1", 10) || 1);
      return categoriseView(ctx);
    case "cattog": {
      const cur = new Set(ctx.session.catSelected ?? []);
      if (cur.has(id)) cur.delete(id); else cur.add(id);
      ctx.session.catSelected = [...cur].slice(0, 500);
      await ctx.answerCallbackQuery().catch(() => undefined);
      return categoriseView(ctx);
    }
    case "catpage": {
      const r = await listProductsForCategorising({ page: ctx.session.catPage ?? 1, pageSize: 12, filter: ctx.session.catFilter, search: ctx.session.catSearch });
      const ids = r.items.map((i) => i.id);
      const cur = new Set(ctx.session.catSelected ?? []);
      const allOn = ids.every((x) => cur.has(x));
      for (const x of ids) { if (allOn) cur.delete(x); else cur.add(x); }
      ctx.session.catSelected = [...cur].slice(0, 500);
      await ctx.answerCallbackQuery({ text: allOn ? "Page cleared" : `Selected ${ids.length}` }).catch(() => undefined);
      return categoriseView(ctx);
    }
    case "catall": {
      const ids = await productIdsForCategorising(ctx.session.catFilter, ctx.session.catSearch);
      const cur = ctx.session.catSelected ?? [];
      ctx.session.catSelected = cur.length >= ids.length ? [] : ids;
      await ctx.answerCallbackQuery({ text: cur.length >= ids.length ? "Cleared" : `Selected ${ids.length}` }).catch(() => undefined);
      return categoriseView(ctx);
    }
    case "catclr":
      ctx.session.catSelected = [];
      await ctx.answerCallbackQuery().catch(() => undefined);
      return categoriseView(ctx);
    case "catsearch":
      ctx.session.awaiting = "admin_cat_search";
      await askStep(ctx, "🔍 Send part of a product name to filter the list (or <code>-</code> to clear):");
      return;
    case "catmove": {
      const target = ctx.session.catTarget ?? "";
      const ids = ctx.session.catSelected ?? [];
      if (!target || ids.length === 0) { await ctx.answerCallbackQuery({ text: "Nothing selected" }).catch(() => undefined); return; }
      const n = await bulkSetCategory(ids, target);
      ctx.session.catSelected = [];
      await ctx.answerCallbackQuery().catch(() => undefined);
      flash(ctx, `🗂 Moved <b>${n}</b> product(s) into this category. They now appear under its tile in Shop by Category.`);
      return categoriseView(ctx);
    }
    case "catemoji":
      ctx.session.catTarget = id;
      ctx.session.awaiting = "admin_cat_emoji";
      await askStep(ctx, "😀 Send ONE emoji to use as this category's tile icon (or <code>-</code> to remove it):");
      return;
    case "catren":
      ctx.session.catTarget = id;
      ctx.session.awaiting = "admin_cat_rename";
      await askStep(ctx, "✏️ Send the new <b>category name</b>:");
      return;
    case "cattgl": {
      const cats = await listCategoriesAdmin();
      const c = cats.find((x) => x.id === id);
      await setCategoryActive(id, !(c?.isActive ?? true));
      await ctx.answerCallbackQuery({ text: c?.isActive ? "Hidden from the grid" : "Shown in the grid" }).catch(() => undefined);
      return categoriesAdminView(ctx);
    }
    case "catdel": {
      const r = await deleteCategory(id);
      await ctx.answerCallbackQuery().catch(() => undefined);
      flash(ctx, `🗑 Category deleted. ${r.moved} product(s) moved to Uncategorized — nothing was lost.`);
      return categoriesAdminView(ctx);
    }
    case "tks": return ticketsListView(ctx);
    case "tk": return ticketDetailView(ctx, id);
    case "tkpic": {
      const proof = await getTicketProof(id);
      if (!proof) { await ctx.reply("No screenshot on that message."); return; }
      await ctx.replyWithPhoto(proof, { caption: "📷 Customer screenshot" });
      return;
    }
    case "tkre":
      ctx.session.ticketId = id;
      ctx.session.awaiting = "admin_ticket_reply";
      await askStep(ctx, "💬 Send your <b>reply</b> — the customer gets it as a message in the bot:");
      return;
    case "tkres": {
      const r = await setTicketStatus(id, "RESOLVED");
      await ctx.answerCallbackQuery({ text: r.ok ? "Marked resolved" : "Not found" }).catch(() => undefined);
      return ticketDetailView(ctx, id);
    }
    case "tkcls": {
      const r = await setTicketStatus(id, "CLOSED");
      await ctx.answerCallbackQuery({ text: r.ok ? "Closed" : "Not found" }).catch(() => undefined);
      return ticketDetailView(ctx, id);
    }
    case "tkrepl": {
      // Goodwill replacement from inside a ticket — a human decision, out of warranty.
      const res = await issueReplacementFromTicket(id, { approvedBy: String(ctx.from?.id ?? "admin") });
      await ctx.reply(
        res.ok
          ? [
              "✅ <b>Replacement issued.</b>",
              "",
              `The customer has the new details, the full result is on the ticket thread, and the ticket is now RESOLVED.`,
              res.detail?.replacementOrderNumber ? `🧾 Replacement order: <b>${res.detail.replacementOrderNumber}</b>` : "",
              res.detail?.oldTail ? `❌ Replaced unit ending …${res.detail.oldTail}` : "",
              res.detail ? `✅ New unit ending …${res.detail.newTail}` : "",
            ].filter(Boolean).join("\n")
          // The ticket is deliberately LEFT OPEN on failure, so it can be retried.
          : `❌ ${res.reason === "NO_STOCK" ? "No spare stock left to replace with. Add stock, then try again." : res.reason === "NOT_AUTOMATIC" ? "This product is not auto-deliverable — deliver manually from the order." : res.reason ?? "Could not replace."}\n\n<i>The ticket is still open so you can retry — nothing was closed.</i>`,
        { parse_mode: "HTML" },
      );
      return ticketDetailView(ctx, id);
    }
    case "tkrep": {
      // Shortcut straight off the alert: `id` is the ORDER ITEM, not the ticket.
      const tid = await findTicketByOrderItem(id);
      if (!tid) { await ctx.reply("Ticket not found for that item."); return; }
      const res = await issueReplacementFromTicket(tid, { approvedBy: String(ctx.from?.id ?? "admin"), orderItemId: id });
      await ctx.reply(
        res.ok
          ? `✅ Replacement issued, details posted to the ticket, ticket resolved.${res.detail?.replacementOrderNumber ? `\n🧾 ${res.detail.replacementOrderNumber}` : ""}`
          : `❌ ${res.reason ?? "Could not replace."} — the ticket is still open, so you can retry.`,
      );
      return ticketDetailView(ctx, tid);
    }
    case "reps": return replacementsListView(ctx);
    case "rrview": return replacementDetailView(ctx, id);
    case "rrpic": {
      const r = await getReplacementRequest(id);
      if (!r?.proofFileId) { await ctx.reply("No screenshot on this request."); return; }
      await ctx.replyWithPhoto(r.proofFileId, { caption: `📷 Proof — ${escapeHtml(r.label)} (${r.orderNumber})` });
      return;
    }
    case "rrall": {
      const res = await approveReplacementsForOrder(id, String(ctx.from?.id ?? "admin"));
      await ctx.reply(
        res.failed.length === 0
          ? `✅ ${res.done} replacement(s) issued and sent to the customer.`
          : `✅ ${res.done} issued · ⚠️ ${res.failed.length} failed (${res.failed.map((f) => f.reason).join(", ")}). The failed ones are still pending — add stock and retry.`,
      );
      return replacementsListView(ctx);
    }
    case "rrok": {
      const res = await approveReplacement(id, String(ctx.from?.id ?? "admin"));
      if (res.ok) await ctx.reply("✅ Replacement approved — a different unit was issued and sent to the customer.");
      else await ctx.reply(res.reason === "NO_STOCK" ? "❌ No spare stock left to replace with. Add stock keys, then approve again." : res.reason === "ALREADY_REVIEWED" ? "This request was already reviewed." : res.reason === "NOT_AUTOMATIC" ? "❌ This product is not auto-deliverable — deliver a replacement manually from the order." : res.reason === "FAILED" ? "❌ Replacement failed (not a stock problem) — check the worker logs." : "❌ Could not replace.");
      return replacementsListView(ctx);
    }
    case "rrno":
      ctx.session.admReplaceId = id;
      ctx.session.awaiting = "admin_reject_note";
      await askStep(ctx, "❌ Send a short <b>reason</b> the customer will see, or <code>-</code> to decline without a note:");
      return;
    case "tst": {
      const page = Math.max(1, Number.parseInt(id || "1", 10) || 1);
      const st = (ctx.session.tstFilter ?? "ALL") as "DRAFT" | "PENDING" | "PUBLISHED" | "ARCHIVED" | "ALL";
      const [list, stats] = await Promise.all([
        listTestimonials({ page, pageSize: 6, status: st, search: ctx.session.tstSearch }),
        testimonialStats(),
      ]);
      const kb = new InlineKeyboard();
      kb.add(sbtn("➕ Add testimonial", cb("adm", "tstadd"), "success")).row();
      for (const t of list.rows) {
        const tag = t.status === "PUBLISHED" ? "🟢" : t.status === "PENDING" ? "🕐" : t.status === "ARCHIVED" ? "📦" : "✏️";
        kb.text(`${tag}${t.pinned ? "📌" : ""}${t.spamScore >= 40 ? "⚠️" : ""} ${"⭐".repeat(t.rating)} ${t.customerName.slice(0, 16)}`, cb("adm", "tstv", t.id)).row();
      }
      if (list.pages > 1) {
        const nav: Array<ReturnType<typeof sbtn>> = [];
        if (list.page > 1) nav.push(sbtn("◀️ Prev", cb("adm", "tst", String(list.page - 1)), "primary"));
        if (list.page < list.pages) nav.push(sbtn("Next ▶️", cb("adm", "tst", String(list.page + 1)), "primary"));
        if (nav.length) kb.add(...nav).row();
      }
      kb.add(sbtn(`🔎 ${st}`, cb("adm", "tstfilt"), "primary"), sbtn(ctx.session.tstSearch ? `🔍 "${ctx.session.tstSearch.slice(0, 8)}" ✖️` : "🔍 Search", cb("adm", ctx.session.tstSearch ? "tstclr" : "tstsrch"), "primary")).row();
      kb.add(sbtn("📤 Export", cb("adm", "tstexp"), "primary"), sbtn("📥 Import", cb("adm", "tstimp"), "primary")).row();
      kb.text("◀️ Back", cb("adm", "m_content"));
      await show(ctx, [
        "💬 <b>Testimonials</b>",
        `🟢 ${stats.published} published · 🕐 ${stats.pending} pending · ✏️ ${stats.draft} draft · 📦 ${stats.archived} archived`,
        stats.published > 0 ? `Shown rating on cards: <b>${stats.avgShown.toFixed(1)}</b>★` : "",
        stats.flagged > 0 ? `⚠️ <b>${stats.flagged}</b> flagged as possible spam` : "",
        "",
        `Showing <b>${st}</b>${ctx.session.tstSearch ? ` · matching “${escapeHtml(ctx.session.tstSearch)}”` : ""} · page ${list.page}/${list.pages} · ${list.total} total`,
        "",
        ...list.rows.flatMap((t) => [
          `${t.status === "PUBLISHED" ? "🟢" : t.status === "PENDING" ? "🕐" : t.status === "ARCHIVED" ? "📦" : "✏️"} ${"⭐".repeat(t.rating)} <b>${escapeHtml(t.customerName)}</b>${t.company ? ` · ${escapeHtml(t.company)}` : ""}${t.pinned ? " 📌" : ""}${t.featured ? " ⭐" : ""}`,
          `   <i>${escapeHtml(t.body).slice(0, 140)}</i>`,
          `   📄 source: ${escapeHtml(t.source).slice(0, 60)}${t.spamScore >= 40 ? ` · ⚠️ spam score ${t.spamScore}` : ""}`,
        ]),
        "",
        "<i>ℹ️ Testimonials are marketing content. They never change your ⭐ star average, which comes only from approved customer reviews on real orders.</i>",
      ].filter((l) => l !== "").join("\n").slice(0, 3900), kb, true);
      return;
    }
    case "tstfilt": {
      const order = ["ALL", "PUBLISHED", "PENDING", "DRAFT", "ARCHIVED"] as const;
      const cur = (ctx.session.tstFilter ?? "ALL") as (typeof order)[number];
      ctx.session.tstFilter = order[(order.indexOf(cur) + 1) % order.length];
      return handleAdminCallback(ctx, "tst", ["1"]);
    }
    case "tstsrch":
      ctx.session.awaiting = "admin_tst_search";
      await askStep(ctx, "🔍 Send a name, product or phrase to search testimonials:");
      return;
    case "tstclr":
      ctx.session.tstSearch = undefined;
      return handleAdminCallback(ctx, "tst", ["1"]);
    case "tstadd":
      ctx.session.tstDraft = {};
      ctx.session.awaiting = "admin_tst_name";
      await askStep(ctx, [
        "💬 <b>New testimonial</b> · Step 1/5",
        "",
        "Send the <b>customer's name</b> (as you have permission to show it):",
      ].join("\n"));
      return;
    case "tstv": {
      const t = await getTestimonial(id);
      if (!t) { await ctx.reply("That testimonial is gone."); return handleAdminCallback(ctx, "tst", ["1"]); }
      const lg = await testimonialLog(id, 5);
      const kb = new InlineKeyboard();
      kb.add(
        sbtn(t.status === "PUBLISHED" ? "📦 Unpublish" : "🟢 Publish", cb("adm", t.status === "PUBLISHED" ? "tstdraft" : "tstpub", id), t.status === "PUBLISHED" ? "primary" : "success"),
        sbtn("📦 Archive", cb("adm", "tstarch", id), "primary"),
      ).row();
      kb.add(
        sbtn(t.pinned ? "📌 Unpin" : "📌 Pin", cb("adm", "tstpin", id), "primary"),
        sbtn(t.featured ? "⭐ Unfeature" : "⭐ Feature", cb("adm", "tstfeat", id), "primary"),
      ).row();
      kb.add(sbtn("✏️ Edit text", cb("adm", "tstedit", id), "primary"), sbtn("🔢 Order", cb("adm", "tstord", id), "primary")).row();
      kb.add(sbtn("🗑 Delete", cb("adm", "tstdel", id), "danger")).row();
      kb.text("◀️ Back", cb("adm", "tst", "1"));
      await show(ctx, [
        `💬 <b>Testimonial</b> — ${"⭐".repeat(t.rating)}`,
        `📌 Status: <b>${t.status}</b>${t.pinned ? " · 📌 pinned" : ""}${t.featured ? " · ⭐ featured" : ""}`,
        `👤 <b>${escapeHtml(t.customerName)}</b>${t.company ? ` · ${escapeHtml(t.company)}` : ""}`,
        t.productName ? `📦 ${escapeHtml(t.productName)}` : "",
        `🌐 ${t.locale} · 🔢 order ${t.sortOrder}`,
        "",
        `💬 <i>${escapeHtml(t.body)}</i>`,
        "",
        `📄 <b>Source:</b> ${escapeHtml(t.source)}`,
        t.verified ? "✅ Linked to a real order — shows as a verified purchase" : "ℹ️ Not order-linked — shows as “shared with permission”",
        t.spamScore >= 40 ? `⚠️ Spam score <b>${t.spamScore}</b>/100 — check before publishing` : "",
        lg.length ? `\n🧾 <b>History</b>\n${lg.map((l) => `• ${l.action}${l.detail ? ` — ${escapeHtml(l.detail)}` : ""} · ${l.at.toISOString().slice(5, 16).replace("T", " ")}`).join("\n")}` : "",
      ].filter((l) => l !== "").join("\n"), kb, true);
      return;
    }
    case "tstpub": { await setTestimonialStatus(id, "PUBLISHED", "bot-admin"); await ctx.reply("🟢 Published — customers can see it now."); return handleAdminCallback(ctx, "tstv", [id]); }
    case "tstdraft": { await setTestimonialStatus(id, "DRAFT", "bot-admin"); await ctx.reply("✏️ Unpublished — back to draft."); return handleAdminCallback(ctx, "tstv", [id]); }
    case "tstarch": { await setTestimonialStatus(id, "ARCHIVED", "bot-admin"); await ctx.reply("📦 Archived."); return handleAdminCallback(ctx, "tst", ["1"]); }
    case "tstpin": { const v = await toggleTestimonialFlag(id, "pinned", "bot-admin"); await ctx.answerCallbackQuery({ text: v ? "Pinned" : "Unpinned" }).catch(() => undefined); return handleAdminCallback(ctx, "tstv", [id]); }
    case "tstfeat": { const v = await toggleTestimonialFlag(id, "featured", "bot-admin"); await ctx.answerCallbackQuery({ text: v ? "Featured" : "Unfeatured" }).catch(() => undefined); return handleAdminCallback(ctx, "tstv", [id]); }
    case "tstord":
      ctx.session.tstTarget = id; ctx.session.awaiting = "admin_tst_order";
      await askStep(ctx, "🔢 Send a display order number (lower shows first, e.g. <code>1</code>):");
      return;
    case "tstedit":
      ctx.session.tstTarget = id; ctx.session.awaiting = "admin_tst_editbody";
      await askStep(ctx, "✏️ Send the corrected testimonial text:");
      return;
    case "tstdel": {
      const kb = new InlineKeyboard()
        .add(sbtn("🗑 Yes, delete", cb("adm", "tstdeldo", id), "danger")).row()
        .text("◀️ Cancel", cb("adm", "tstv", id));
      await show(ctx, "🗑 <b>Delete this testimonial?</b>\n\nThis cannot be undone. Archive it instead if you might want it later.", kb, true);
      return;
    }
    case "tstdeldo": { await deleteTestimonial(id, "bot-admin"); await ctx.reply("🗑 Deleted."); return handleAdminCallback(ctx, "tst", ["1"]); }
    case "tstexp": {
      const json = await exportTestimonials();
      await ctx.replyWithDocument(new InputFile(Buffer.from(json, "utf8"), "testimonials.json"), { caption: "📤 All testimonials. Re-import this file to restore them." });
      return;
    }
    case "tstimp":
      ctx.session.awaiting = "admin_tst_import";
      await askStep(ctx, "📥 Send the <b>testimonials.json</b> file (or paste the JSON).\n\n<i>Imported entries land as PENDING, and rows without a source are skipped.</i>");
      return;
    case "revs": {
      const page = Math.max(1, Number.parseInt(id || "1", 10) || 1);
      const filter = (ctx.session.revFilter ?? "pending") as "pending" | "approved" | "rejected" | "all";
      const [list, st, dist] = await Promise.all([listReviews(page, 6, filter), storeRating(), ratingBreakdown()]);
      const kb = new InlineKeyboard();
      for (const r of list.rows) {
        const tag = r.status === "PENDING" ? "🕐" : r.status === "APPROVED" ? "✅" : "❌";
        kb.text(`${tag} ${"⭐".repeat(r.rating)} ${r.who.slice(0, 12)}${r.product ? ` · ${r.product.slice(0, 12)}` : ""}`, cb("adm", "revv", r.id)).row();
      }
      if (list.pages > 1) {
        const nav: Array<ReturnType<typeof sbtn>> = [];
        if (list.page > 1) nav.push(sbtn("◀️ Prev", cb("adm", "revs", String(list.page - 1)), "primary"));
        if (list.page < list.pages) nav.push(sbtn("Next ▶️", cb("adm", "revs", String(list.page + 1)), "primary"));
        if (nav.length) kb.add(...nav).row();
      }
      kb.add(sbtn(`🔎 ${filter}`, cb("adm", "revfilt"), "primary"), sbtn("🔄 Refresh", cb("adm", "revs", String(list.page)), "primary")).row();
      kb.text("◀️ Back", cb("adm", "m_content"));
      const max = Math.max(1, ...dist.map((d) => d.count));
      const chart = st.count > 0 ? dist.map((d) => `${d.stars}⭐ ${"█".repeat(Math.round((d.count / max) * 12)).padEnd(12, "░")} ${d.count}`) : [];
      const lines = [
        "⭐ <b>Reviews &amp; Moderation</b>",
        st.count > 0 ? `${st.stars} <b>${st.avg.toFixed(1)}</b>/5 from <b>${st.count}</b> approved review(s)` : "<i>No approved reviews yet.</i>",
        list.pending > 0 ? `🕐 <b>${list.pending}</b> awaiting your approval` : "✅ Nothing pending",
        "",
        ...(chart.length ? [...chart, ""] : []),
        `Showing <b>${filter}</b> · page ${list.page}/${list.pages} · ${list.total} total`,
        "",
      ];
      for (const r of list.rows) {
        const tag = r.status === "PENDING" ? "🕐" : r.status === "APPROVED" ? "✅" : "❌";
        lines.push(`${tag} ${"⭐".repeat(r.rating)} · <b>${escapeHtml(r.who)}</b>${r.verified ? " ✅<i>verified</i>" : ""} · ${r.at.toISOString().slice(5, 16).replace("T", " ")}`);
        if (r.product) lines.push(`   📦 ${escapeHtml(r.product)}`);
        if (r.comment) lines.push(`   <i>${escapeHtml(r.comment).slice(0, 200)}</i>`);
        if (r.rejectReason) lines.push(`   ❌ ${escapeHtml(r.rejectReason)}`);
      }
      lines.push("", "<i>Tap a review to moderate. You can approve, reject or reply — the star rating and the customer's words can never be edited.</i>");
      await show(ctx, lines.join("\n").slice(0, 3900), kb, true);
      return;
    }
    case "revfilt": {
      const order = ["pending", "approved", "rejected", "all"] as const;
      const cur = (ctx.session.revFilter ?? "pending") as (typeof order)[number];
      ctx.session.revFilter = order[(order.indexOf(cur) + 1) % order.length];
      return handleAdminCallback(ctx, "revs", ["1"]);
    }
    case "revv": {
      const r = await getReview(id);
      if (!r) { await ctx.reply("That review is gone."); return handleAdminCallback(ctx, "revs", ["1"]); }
      const log = await moderationLog(id, 5);
      const kb = new InlineKeyboard();
      if (r.status !== "APPROVED") kb.add(sbtn("✅ Approve", cb("adm", "revok", r.id), "success")).row();
      if (r.status !== "REJECTED") kb.add(sbtn("❌ Reject", cb("adm", "revno", r.id), "danger")).row();
      kb.add(sbtn("💬 Reply", cb("adm", "revrep", r.id), "primary"), sbtn(r.verified ? "✅ Verified — unmark" : "☑️ Mark verified", cb("adm", "revver", r.id), "primary")).row();
      kb.text("◀️ Back", cb("adm", "revs", "1"));
      await show(ctx, [
        `⭐ <b>Review</b> — ${"⭐".repeat(r.rating)} <b>${r.rating}/5</b>`,
        `📌 Status: <b>${r.status}</b>${r.verified ? " · ✅ verified purchase" : ""}`,
        `👤 ${escapeHtml(r.who)}  🆔 <code>${r.telegramId || "—"}</code>`,
        r.product ? `📦 ${escapeHtml(r.product)}` : "",
        "",
        r.comment ? `💬 <i>${escapeHtml(r.comment)}</i>` : "<i>No written comment.</i>",
        r.reply ? `\n🏬 <b>Your reply:</b> ${escapeHtml(r.reply)}` : "",
        r.rejectReason ? `\n❌ Rejected: ${escapeHtml(r.rejectReason)}` : "",
        log.length ? `\n🧾 <b>History</b>\n${log.map((l) => `• ${l.action}${l.reason ? ` — ${escapeHtml(l.reason)}` : ""} · ${l.at.toISOString().slice(5, 16).replace("T", " ")}`).join("\n")}` : "",
      ].filter(Boolean).join("\n"), kb, true);
      return;
    }
    case "revok": {
      const ok = await approveReview(id);
      await ctx.reply(ok ? "✅ Approved — it is now public and counts toward your rating." : "Couldn't approve that.");
      return handleAdminCallback(ctx, "revs", ["1"]);
    }
    case "revno": {
      const kb = new InlineKeyboard();
      for (const reason of REJECT_REASONS) kb.text(`❌ ${reason}`, cb("adm", "revnodo", `${id}~${reason.slice(0, 6)}`)).row();
      kb.text("◀️ Back", cb("adm", "revv", id));
      await show(ctx, "❌ <b>Why are you rejecting this review?</b>\n\nThe customer's rating and words are kept on record — the review simply is not published and does not count.", kb, true);
      return;
    }
    case "revnodo": {
      const [rid, code] = (id || "").split("~");
      const reason = REJECT_REASONS.find((r) => r.startsWith(code ?? "")) ?? "Rejected";
      const ok = await rejectReview(rid ?? "", reason);
      await ctx.reply(ok ? `❌ Rejected (${reason}). It stays out of your public rating.` : "Couldn't reject that.");
      return handleAdminCallback(ctx, "revs", ["1"]);
    }
    case "revrep":
      ctx.session.revTarget = id;
      ctx.session.awaiting = "admin_rev_reply";
      await askStep(ctx, "💬 Send your public reply to this review.\n\n<i>This is shown under the review. It does not change what the customer wrote or scored.</i>");
      return;
    case "revver": {
      const r = await getReview(id);
      if (!r) return;
      await setVerifiedPurchase(id, !r.verified);
      await ctx.answerCallbackQuery({ text: r.verified ? "Unmarked" : "Marked verified" }).catch(() => undefined);
      return handleAdminCallback(ctx, "revv", [id]);
    }

    case "fup": {
      const c = await getFollowupConfig();
      const kb = new InlineKeyboard()
        .add(sbtn(c.enabled ? "✅ ON — turn off" : "🚫 OFF — turn on", cb("adm", "fuptog"), c.enabled ? "success" : "danger")).row()
        .text("✏️ Message", cb("adm", "fuptext")).text("⏱ Delay", cb("adm", "fupdelay")).row()
        .text("🔗 Button (label + link)", cb("adm", "fupbtn")).row()
        .add(sbtn("📤 Send me a preview", cb("adm", "fuptest"), "primary")).row()
        .text("◀️ Back", cb("adm", "m_content"));
      await show(ctx, [
        "💬 <b>After-sale message</b>",
        `Status: <b>${c.enabled ? "ON" : "OFF"}</b> · sent <b>${c.delayMins} min</b> after delivery`,
        c.btnText && c.btnUrl ? "" : "<i>Default button: ⭐ Leave a review (rating captured in the bot, customer thanked instantly by name).</i>",
        "",
        "Sent automatically once an order is delivered — ask for a review, or promote your website/channel.",
        "",
        "<b>Placeholders:</b> <code>{name}</code> <code>{order}</code> <code>{product}</code> <code>{store}</code>",
        "",
        "<b>Current message:</b>",
        c.text,
        c.btnText && c.btnUrl ? `\n🔗 Button: <b>${escapeHtml(c.btnText)}</b> → ${escapeHtml(c.btnUrl)}` : "\n<i>No button set.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "fuptog": {
      const c = await getFollowupConfig();
      const n = await setFollowupConfig({ enabled: !c.enabled });
      await ctx.reply(n.enabled ? `✅ After-sale message is ON — sent ${n.delayMins} min after each delivery.` : "🚫 After-sale message is OFF.");
      return handleAdminCallback(ctx, "fup", []);
    }
    case "fuptext":
      ctx.session.awaiting = "admin_fup_text";
      await askStep(ctx, "✏️ Send the <b>after-sale message</b>.\n\nUse <code>{name}</code> <code>{order}</code> <code>{product}</code> <code>{store}</code> — premium emoji OK.");
      return;
    case "fupdelay":
      ctx.session.awaiting = "admin_fup_delay";
      await askStep(ctx, "⏱ How many <b>minutes</b> after delivery should it be sent? (e.g. <code>60</code>, or <code>0</code> for immediately)");
      return;
    case "fupbtn":
      ctx.session.awaiting = "admin_fup_btn";
      await askStep(ctx, "🔗 Send the button as <code>Label | https://your-link</code>\n\nExample: <code>⭐ Leave a review | https://t.me/yourchannel</code>\n\nSend <code>-</code> to remove the button.");
      return;
    case "fuptest": {
      const c = await getFollowupConfig();
      const text = renderFollowup(c.text, { name: ctx.from?.first_name ?? "there", order: "GIS-2026-000128", product: "Office 365 100GB", store: loadConfig().STORE_NAME });
      const kb2 = c.btnText && c.btnUrl ? new InlineKeyboard().url(c.btnText, c.btnUrl) : undefined;
      await ctx.reply(text, { parse_mode: "HTML", ...(kb2 ? { reply_markup: kb2 } : {}) }).catch(async () => {
        await ctx.reply("⚠️ That message failed to send — check the HTML tags and the button link (must start with https://).");
      });
      return;
    }
    case "trcfg": {
      const cur = await getTranslateProvider();
      const kb = new InlineKeyboard()
        .add(sbtn(`${cur === "libre" ? "✅ " : ""}LibreTranslate`, cb("adm", "trset", "libre"), "primary")).row()
        .add(sbtn(`${cur === "google" ? "✅ " : ""}Google Translate`, cb("adm", "trset", "google"), "primary")).row()
        .add(sbtn(`${cur === "deepl" ? "✅ " : ""}DeepL`, cb("adm", "trset", "deepl"), "primary")).row()
        .add(sbtn(`${cur === "none" ? "✅ " : ""}Off (English only)`, cb("adm", "trset", "none"), "danger")).row();
      if (cur !== "none") kb.add(sbtn("🧪 Test now (→ हिन्दी)", cb("adm", "trtest"), "primary")).row();
      kb.text("◀️ Back", cb("adm", "m_content"));
      await show(ctx, [
        "🌐 <b>Auto-Translate</b>",
        `Current: <b>${cur}</b>`,
        "",
        "When a customer picks a language (🌐 Language), <b>every screen and button</b> they see is translated automatically, and cached so each phrase is paid for once.",
        "Never translated: keys/passwords/codes, links, order & delivery screens, and this admin panel.",
        "",
        "<b>Google</b> (best quality, 100+ languages): Google Cloud → APIs & Services → enable <b>Cloud Translation API</b> → Credentials → Create API key (restrict it to Cloud Translation API). Pay-as-you-go; the first 500 000 characters a month are free.",
        "",
        "Pick a provider — you'll be asked for the API key next (your message is deleted right away; the key is stored encrypted).",
      ].join("\n"), kb, true);
      return;
    }
    case "trtest": {
      const r = await testTranslation("hi").catch(() => ({ ok: false, text: "test failed" }));
      flash(ctx, r.ok ? `✅ Works: ${r.text.slice(0, 120)}` : `⚠️ ${r.text.slice(0, 150)}`);
      return handleAdminCallback(ctx, "trcfg", []);
    }
    case "trset": {
      if (id === "none") {
        await setTranslateCreds("none", undefined, undefined);
        await ctx.reply("🌐 Auto-translate is <b>off</b> — everyone sees the original English text.", { parse_mode: "HTML" });
        return sendPanel(ctx, false);
      }
      ctx.session.trProvider = id;
      ctx.session.awaiting = "admin_tr_key";
      const hint = id === "libre"
        ? "LibreTranslate: send your API key, or <code>-</code> if your instance needs none."
        : id === "google"
          ? "Google Translate: send your Cloud Translation API key."
          : "DeepL: send your DeepL Auth Key.";
      await askStep(ctx, `🌐 <b>${id}</b>\n${hint}`);
      return;
    }
    case "pricealert": {
      const a = ctx.session.priceAlert;
      ctx.session.priceAlert = undefined;
      if (!a) { await ctx.reply("That price change expired."); return sendPanel(ctx, false); }
      const r = await announcePriceChange(a.productId, a.oldMinor, a.newMinor, a.currency as "USD" | "INR");
      await ctx.reply(r.announced ? `📣 Sent to ${r.targets ?? 0} customers. 🎉` : "Couldn't announce that.");
      return productView(ctx, a.productId);
    }
    case "promot": {
      const ps = await listProductsBrief(20);
      const kb = new InlineKeyboard();
      for (const pr of ps) kb.text(`${pr.iconEmoji ? `${pr.iconEmoji} ` : ""}${pr.name.slice(0, 26)}`, cb("adm", "promotp", pr.id)).row();
      kb.text("◀️ Back", cb("adm", "m_mkt"));
      await show(ctx, "📣 <b>Promo Templates</b>\n\nPick the product to announce. You'll choose a style, or let it rotate automatically.", kb, true);
      return;
    }
    case "promotp": {
      ctx.session.promoProduct = id;
      const kb = new InlineKeyboard();
      kb.add(sbtn("🎲 Auto — rotate style", cb("adm", "promoq", "auto"), "success")).row();
      for (const st of PROMO_STYLES) kb.text(STYLE_LABELS[st], cb("adm", "promoq", st)).row();
      kb.text("◀️ Back", cb("adm", "promot"));
      await show(ctx, "📣 <b>Choose a style</b>\n\nTap one to preview it before sending.\n\n<i>Auto never repeats the same style twice in a row for a product.</i>", kb, true);
      return;
    }
    case "promoq": {
      const pid = ctx.session.promoProduct ?? "";
      const c = await promoContext(pid);
      if (!c) { await ctx.reply("That product isn't active."); return handleAdminCallback(ctx, "promot", []); }
      const style = (id === "auto" ? PROMO_STYLES[0] : id) as (typeof PROMO_STYLES)[number];
      ctx.session.promoStyle = id;
      await ctx.reply(renderPromo(style, c), {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard()
          .add(sbtn(id === "auto" ? "📣 Send (rotating style)" : "📣 Send this", cb("adm", "promogo"), "success")).row()
          .text("◀️ Another style", cb("adm", "promotp", pid)),
      });
      return;
    }
    case "promogo": {
      const pid = ctx.session.promoProduct ?? "";
      const st = (ctx.session.promoStyle ?? "auto") as "auto" | (typeof PROMO_STYLES)[number];
      const r = await announcePromo(pid, st);
      await ctx.reply(r.ok ? `📣 Sent to <b>${r.targets ?? 0}</b> customers using the <b>${r.style}</b> style. 🎉` : "Couldn't send that.", { parse_mode: "HTML" });
      return handleAdminCallback(ctx, "promot", []);
    }
    case "autop": {
      const a = await getAutoPromo();
      const kb = new InlineKeyboard()
        .add(sbtn(a.enabled ? "✅ ON — turn off" : "🚫 OFF — turn on", cb("adm", "autoptog"), a.enabled ? "success" : "danger")).row()
        .add(sbtn("⏱ How often", cb("adm", "autoph"), "primary")).row()
        .text("◀️ Back", cb("adm", "m_mkt"));
      await show(ctx, [
        "🤖 <b>Auto-Promo</b>",
        `Status: <b>${a.enabled ? "ON" : "OFF"}</b> · every <b>${a.everyHours}h</b>`,
        a.lastRunAt ? `Last post: ${a.lastRunAt.slice(0, 16).replace("T", " ")}` : "",
        "",
        "Posts one product on its own, with a <b>different style each time</b>, so your channel stays active without looking copy-pasted.",
        "",
        a.productIds.length ? `🎯 Rotating <b>${a.productIds.length}</b> chosen product(s).` : "🎯 Rotating your pinned and newest active products.",
      ].filter(Boolean).join("\n"), kb, true);
      return;
    }
    case "autoptog": {
      const a = await getAutoPromo();
      const n = await setAutoPromo({ enabled: !a.enabled });
      await ctx.reply(n.enabled ? `🤖 Auto-Promo is ON — next post within ${n.everyHours}h.` : "🚫 Auto-Promo is OFF.");
      return handleAdminCallback(ctx, "autop", []);
    }
    case "autoph":
      ctx.session.awaiting = "admin_autop_hours";
      await askStep(ctx, "⏱ Post how often? Send the number of <b>hours</b> (e.g. <code>12</code>):");
      return;
    case "cataloglist": {
      const kb = new InlineKeyboard()
        .add(sbtn("📣 Send full stock list", cb("adm", "catalogo", "all"), "success")).row()
        .add(sbtn("📦 In-stock items only", cb("adm", "catalogo", "instock"), "primary")).row()
        .text("◀️ Back", cb("adm", "m_mkt"));
      await show(ctx, [
        "🗂 <b>Share full stock list</b>",
        "",
        "Sends every live product to all customers as a clean stock list:",
        "",
        "<i>🎁 Product Name</i>",
        "<i>🎁 12 in stock · $4.99</i>",
        "",
        "Long lists are split automatically so nothing gets cut off.",
      ].join("\n"), kb, true);
      return;
    }
    case "catalogo": {
      await ctx.reply("⏳ Building the stock list…");
      const r = await announceCatalogue({ inStockOnly: id === "instock" });
      await ctx.reply(`🗂 Sent <b>${r.products}</b> products to <b>${r.targets}</b> customers. 🎉`, { parse_mode: "HTML" });
      return sendPanel(ctx, false);
    }
    case "wait": {
      const [restock, drops] = await Promise.all([topWatched("RESTOCK", 10), topWatched("PRICE_DROP", 10)]);
      const kb = new InlineKeyboard().text("🔄 Refresh", cb("adm", "wait")).text("◀️ Back", cb("adm", "m_prod"));
      await show(ctx, [
        "🔔 <b>Waiting Lists</b>",
        "",
        restock.length
          ? ["<b>Waiting for restock</b> — buy these first:", ...restock.map((r, i) => `${i + 1}. <b>${escapeHtml(r.name)}</b> — ${r.count} waiting`)].join("\n")
          : "<i>Nobody waiting on a restock right now.</i>",
        "",
        drops.length
          ? ["<b>Watching for a price drop</b>:", ...drops.map((r) => `• ${escapeHtml(r.name)} — ${r.count} watching`)].join("\n")
          : "",
        "",
        "<i>Everyone on a restock list is messaged automatically when you add stock, and price-drop watchers when you lower a price. Each person is told once, then removed.</i>",
      ].filter((l) => l !== "").join("\n"), kb, true);
      return;
    }
    case "fixacc": {
      await ctx.reply("🧰 Checking stored account stock…");
      const r = await repairBrokenAccounts();
      await ctx.reply(
        r.fixed > 0
          ? `✅ Repaired <b>${r.fixed}</b> of ${r.scanned} accounts that were saved in the broken format. They will now deliver correctly.`
          : `✅ Checked ${r.scanned} accounts — none needed repair.`,
        { parse_mode: "HTML" },
      );
      return sendPanel(ctx, false);
    }
    case "wdok": {
      // A short claim id resolved server-side. The old inline form
      // (userId~inrMinor~usdMinor) had no room for the UTR, so the credit was
      // never tied to the payment that justified it. Older buttons still work.
      const claim = await readUpiTopupClaim(id);
      const legacy = (id || "").split("~");
      const uid = claim?.userId ?? legacy[0];
      const inrMinor = claim?.inrMinor ?? Number.parseInt(legacy[1] ?? "0", 10);
      const usdMinor = claim?.usdMinor ?? Number.parseInt(legacy[2] ?? "0", 10);
      const utr = claim?.utr;
      if (!uid || !Number.isFinite(usdMinor) || usdMinor <= 0) { await ctx.reply("That top-up request has expired or is invalid. Ask the customer to resend the UTR."); return; }
      // Credit in the WALLET's currency. UPI top-up is offered to INR customers,
      // whose wallets are INR — crediting the USD figure there gave ₹5 for ₹500.
      const wcur = ((await getWalletSummary(uid).catch(() => null))?.currency ?? "USD") as "USD" | "INR";
      const creditMinor = wcur === "INR" ? inrMinor : usdMinor;
      // idempotencyKey is @unique, so a second tap — or a redelivered callback —
      // cannot credit the same UPI payment twice.
      const res = await adjustUserWalletById(uid, creditMinor, ctx.user.id, {
        note: `UPI top-up ₹${(inrMinor / 100).toFixed(2)}${utr ? ` · UTR ${utr}` : ""}`,
        idempotencyKey: utr ? upiUtrKey(utr) : undefined,
      });
      if (res.duplicate) {
        await ctx.reply("⚠️ That UPI payment has already been credited. Nothing was added a second time.");
        if (utr) await dropUpiTopupClaim(id);
        return;
      }
      if (utr) await dropUpiTopupClaim(id);
      if (res.ok) {
        const tu = await getUserById(uid);
        if (tu) {
          await notifyTopupToAdmins(
            { telegramHandle: null, firstName: tu.label, telegramId: tu.telegramId ? BigInt(tu.telegramId) : null, currency: tu.currency },
            creditMinor, `UPI ₹${(inrMinor / 100).toFixed(2)}`, "", res.newBalanceMinor,
          ).catch(() => undefined);
        }
        await ctx.reply(
          `✅ Credited <b>${fmt(creditMinor, wcur)}</b> for a ₹${(inrMinor / 100).toFixed(2)} UPI payment. New balance: <b>${fmt(Number(res.newBalanceMinor ?? 0n), res.currency ?? wcur)}</b>.`,
          { parse_mode: "HTML" },
        );
        // Plain text: dmUser escapes whatever it is handed, so tags would reach
        // the customer as a literal "<b>".
        await dmUser(uid, `✅ Wallet topped up!\n\n💰 ${fmt(creditMinor, wcur).replace(/<[^>]+>/g, "")} added for your ₹${(inrMinor / 100).toFixed(2)} UPI payment.\nYou can pay for any order instantly now. 🚀`).catch(() => undefined);
        // The "we're verifying your UTR" receipt has done its job now.
        if (tu?.telegramId) await clearChatClutter(tu.telegramId).catch(() => undefined);
      } else {
        await ctx.reply("❌ Couldn't credit that customer.");
      }
      return;
    }
    case "wdno": {
      const rejected = await readUpiTopupClaim(id);
      if (rejected?.utr) { await clearUpiUtrPending(rejected.utr); await dropUpiTopupClaim(id); }
      const rejectTarget = rejected?.userId ?? id;
      if (!rejectTarget) return;
      // Report what actually happened: swallowing the DM failure and saying "the
      // customer has been told" left the operator believing a customer who never
      // heard anything was waiting on nothing. Plain text, because dmUser escapes
      // whatever it is handed.
      const told = await dmUser(rejectTarget, "❌ We could not verify that UPI payment.\n\nPlease double-check the UTR on your receipt and send it again, or open 🎫 Support and our team will help. 🙏").catch(() => false);
      await ctx.reply(told
        ? "❌ Rejected — the customer has been told."
        : "❌ Rejected, but the customer could NOT be messaged (they may have blocked the bot). Reach them another way.");
      return;
    }
    case "tlprice": {
      const r = await rederiveInrPrices(true);
      const ps = pricingSummary();
      if (r.changes.length === 0) {
        await show(ctx, `🔄 <b>Re-derive INR prices</b>\n\n✅ Every INR price already matches the current rate (${ps.rate}) and surcharge (${ps.surchargePct.toFixed(1)}%). Nothing to change.`, new InlineKeyboard().text("◀️ Back", cb("adm", "m_tools")), true);
        return;
      }
      const kb = new InlineKeyboard()
        .add(sbtn(`✅ Apply to ${r.changes.length} price(s)`, cb("adm", "tlpricego"), "success")).row()
        .text("✖️ Cancel", cb("adm", "m_tools"));
      await show(ctx, [
        "🔄 <b>Re-derive INR prices</b>",
        `Rate <b>${ps.rate}</b> INR = \$1 · surcharge <b>${ps.surchargePct.toFixed(1)}%</b>`,
        "",
        `<b>${r.changes.length}</b> price(s) would change:`,
        "",
        ...r.changes.slice(0, 12).map((c) => `• ${escapeHtml(c.name).slice(0, 24)}: ${c.oldInrMinor === null ? "—" : `₹${(c.oldInrMinor / 100).toFixed(2)}`} → <b>₹${(c.newInrMinor / 100).toFixed(2)}</b>  <i>(\$${(c.usdMinor / 100).toFixed(2)})</i>`),
        r.changes.length > 12 ? `<i>…and ${r.changes.length - 12} more</i>` : "",
        "",
        "<i>Nothing is saved until you tap Apply.</i>",
      ].filter((l) => l !== "").join("\n").slice(0, 3900), kb, true);
      return;
    }
    case "tlpricego": {
      const r = await rederiveInrPrices(false);
      await ctx.reply(`✅ Updated <b>${r.applied}</b> INR price(s) at the current rate and surcharge.`, { parse_mode: "HTML" });
      return showSubmenu(ctx, "m_tools").then(() => undefined);
    }
    case "tladj":
      ctx.session.awaiting = "admin_tool_adjust";
      await askStep(ctx, "📈 Send a percentage to apply to <b>every</b> price.\n\n<code>10</code> = +10%, <code>-5</code> = −5%.\n\n<i>You'll see a preview before anything is saved.</i>");
      return;
    case "tladjgo": {
      const pct = ctx.session.toolPct ?? 0;
      ctx.session.toolPct = undefined;
      const r = await bulkAdjustPrices(pct, false);
      await ctx.reply(`✅ Adjusted <b>${r.changed}</b> price(s) by <b>${pct > 0 ? "+" : ""}${pct}%</b>.`, { parse_mode: "HTML" });
      return showSubmenu(ctx, "m_tools").then(() => undefined);
    }
    case "tlkey":
      ctx.session.awaiting = "admin_tool_key";
      await askStep(ctx, "🔍 Paste the key, or the <b>id</b> of an account, to trace who received it:");
      return;
    case "wchk": {
      const list = await findWalletMismatches(20);
      const kb = new InlineKeyboard();
      if (list.length > 0) kb.add(sbtn(`🔧 Add the missing history line (${list.length})`, cb("adm", "wfix"), "success")).row();
      kb.text("🔄 Refresh", cb("adm", "wchk")).text("◀️ Back", cb("adm", "m_tools"));
      await show(ctx, [
        "🧮 <b>Wallet check</b>",
        "",
        list.length === 0
          ? "✅ Every wallet's balance matches its history."
          : list.map((m) => `• ${escapeHtml(m.label)}: balance <b>${fmt(m.cachedMinor, m.currency)}</b> · history ${fmt(m.ledgerMinor, m.currency)} · diff ${fmt(m.diffMinor, m.currency)}`).join("\n"),
        "",
        "<i>A mismatch means the balance changed without a matching history line — before this update a currency switch did exactly that. Repair adds one ADJUSTMENT line per wallet so the history adds up; nobody's balance changes.</i>",
      ].join("\n"), kb, true);
      return;
    }
    case "wfix": {
      const list = await findWalletMismatches(50);
      let n = 0;
      for (const m of list) { const r = await repairWalletLedger(m.walletId, ctx.user.id).catch(() => ({ repaired: false })); if (r.repaired) n++; }
      flash(ctx, `🔧 Repaired <b>${n}</b> wallet histor${n === 1 ? "y" : "ies"}.`);
      return handleAdminCallback(ctx, "wchk", []);
    }
    case "tlstock": {
      const h = await stockHealth();
      const kb = new InlineKeyboard().text("🔄 Refresh", cb("adm", "tlstock")).text("◀️ Back", cb("adm", "m_tools"));
      await show(ctx, [
        "📊 <b>Stock health</b>",
        `📦 Total units in stock: <b>${h.totalUnits}</b>`,
        "",
        h.low.length ? ["⚠️ <b>Running low</b>", ...h.low.map((x) => `• ${escapeHtml(x.name).slice(0, 26)} — <b>${x.left}</b> left`)].join("\n") : "✅ Nothing running low",
        "",
        h.outOfStock.length ? ["❌ <b>Out of stock</b>", ...h.outOfStock.map((x) => `• ${escapeHtml(x.name).slice(0, 26)}${x.waiting ? ` — 🔔 <b>${x.waiting}</b> waiting` : ""}`)].join("\n") : "",
        "",
        h.dead.length ? ["💀 <b>Dead stock</b> — bought but never sold", ...h.dead.map((x) => `• ${escapeHtml(x.name).slice(0, 26)} — ${x.units} units, ${x.ageDays}d old`)].join("\n") : "✅ No dead stock",
        "",
        "<i>Restock the ones with people waiting first. Stop buying the dead ones.</i>",
      ].filter((l) => l !== "").join("\n").slice(0, 3900), kb, true);
      return;
    }
    case "tlrisk":
      ctx.session.awaiting = "admin_tool_risk";
      await askStep(ctx, "🛡 Send the customer's <b>@username</b> or <b>Telegram ID</b> to see their claim history:");
      return;
    case "tlcsv": {
      await ctx.reply("📄 Building the export…");
      const csv = await exportOrdersCsv(90);
      await ctx.replyWithDocument(new InputFile(Buffer.from(csv, "utf8"), `orders-${new Date().toISOString().slice(0, 10)}.csv`), {
        caption: "📄 Last 90 days of orders — opens in Excel or Google Sheets.",
      });
      return;
    }
    case "fxsur": {
      const [bp, rate] = await Promise.all([getInrSurchargeBp(), getInrPerUsdt()]);
      ctx.session.awaiting = "admin_fx_surcharge";
      await askStep(ctx, [
        "🇮🇳 <b>INR price surcharge</b>",
        "",
        `Current: <b>${(bp / 100).toFixed(1)}%</b> on top of the converted price.`,
        "",
        "INR/UPI costs you manual verification, so INR prices carry a surcharge — that makes <b>USDT the cheaper, instant option</b> and steers customers there.",
        "",
        `Example at ${rate} INR = \$1 and ${(bp / 100).toFixed(1)}%:`,
        `• \$10.00 → <b>₹${(1000 * rate * (10000 + bp) / 10000 / 100).toFixed(2)}</b> (₹${(1000 * rate / 100).toFixed(2)} without it)`,
        "",
        "⚠️ Applies to PRICES only — wallet balances, deposits and refunds convert exactly.",
        "",
        "Send the new percentage (e.g. <code>5</code>), or <code>0</code> for none:",
      ].join("\n"));
      return;
    }
    case "fxrate": {
      const rate = await getInrPerUsdt();
      ctx.session.awaiting = "admin_fx_rate";
      await askStep(ctx, [
        "💱 <b>INR ⇄ USD / USDT rate</b>",
        "",
        `Current: <b>${rate} INR = 1 USD (USDT)</b>`,
        "",
        "This one rate is used everywhere:",
        "• wallet deductions when prices and wallet currency differ",
        "• crediting UPI top-ups in USD",
        "• the exact USDT amount quoted for Binance",
        "• showing a USD price in ₹ (and vice-versa)",
        "",
        `Examples at ${rate}: ₹${rate} → $1.00 · $3 → ₹${rate * 3}`,
        "",
        "Send the new rate — how many <b>INR equal 1 USD</b> (e.g. <code>100</code>):",
      ].join("\n"));
      return;
    }
    case "deliver": return manualDeliverView(ctx, id);
    case "inpdone": {
      const r = await markCustomerInputDone(id);
      await ctx.answerCallbackQuery({ text: r.ok ? "✅ Done — customer notified" : r.reason === "ALREADY_DELIVERED" ? "Already done" : `Couldn't complete: ${r.reason ?? "?"}`, show_alert: !r.ok }).catch(() => undefined);
      // The tapped card (alert or deliver screen) becomes a receipt, so nobody taps twice.
      if (r.ok || r.reason === "ALREADY_DELIVERED") await ctx.editMessageReplyMarkup({ reply_markup: new InlineKeyboard().text("✅ Done", cb("mnu", "noop")).text("🏠 Panel", cb("adm", "home")) }).catch(() => undefined);
      return;
    }
    case "pinput": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_product_input";
      const p = await getProductBriefById(id);
      await askStep(ctx, [
        "📧 <b>Ask the customer for something after they pay</b>",
        "",
        `Now: ${p?.customerInputLabel ? `<b>${escapeHtml(p.customerInputLabel)}</b>` : "<i>off</i>"}`,
        "",
        "Send what to ask for, e.g. <code>Email to activate on</code> (an email is checked to be valid) or <code>Instagram username</code>.",
        "Send <code>-</code> to turn it off.",
        "",
        "<i>Such items are completed by you: you get their answer with a ✅ Mark done button.</i>",
      ].join("\n"));
      return;
    }
    case "dlv":
      ctx.session.admManualItemId = id;
      ctx.session.awaiting = "admin_manual_key";
      await askStep(ctx, "🔑 Send the key / login details to deliver to the customer now:");
      return;
    case "cpin":
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_pin";
      await askStep(ctx, "📌 Send a priority number — <b>higher shows higher up</b> in the shop (e.g. <code>100</code> pins to the top). Send <code>0</code> to unpin.");
      return;
    case "cpadd":
      ctx.session.priceProductId = id;
      ctx.session.priceUserId = undefined;
      ctx.session.priceAmountMinor = undefined;
      ctx.session.awaiting = "admin_price_user";
      await askStep(ctx, "👤 Which customer? Send their @username or Telegram numeric ID (they must have used the bot).");
      return;
    case "cpset": {
      const channel = (id === "DIRECT" || id === "API" || id === "BOTH" ? id : "BOTH") as PriceChannel;
      const pid = ctx.session.priceProductId ?? "";
      const uid = ctx.session.priceUserId ?? "";
      const amt = ctx.session.priceAmountMinor ?? 0;
      if (!pid || !uid || amt <= 0) { await sendPanel(ctx, true); return; }
      // Channel chosen — now say how long it stands. One extra tap, because
      // "until this stock runs out" and "until I remove it" are very different
      // promises to a customer.
      ctx.session.priceChannel = channel;
      const label = ctx.session.priceUserLabel ?? "customer";
      const kb = new InlineKeyboard()
        .add(sbtn("⏳ Until this product sells out", cb("adm", "cpsave", "T"), "primary")).row()
        .add(sbtn("🔒 Permanent — until I remove it", cb("adm", "cpsave", "P"), "success")).row()
        .text("✖️ Cancel", cb("adm", "cprice", pid));
      await show(ctx, [
        `💲 <b>${escapeHtml(label)}</b> · <b>${(amt / 100).toFixed(2)}</b> · ${chLabel(channel)}`,
        "",
        "How long should this price stand?",
        "",
        "⏳ <b>Until sold out</b> — when the product runs out of stock the customer goes back to the normal price, so a restock is never sold at an old private rate.",
        "🔒 <b>Permanent</b> — it survives sell-outs and restocks, and only you can end it.",
      ].join("\n"), kb, false);
      return;
    }
    case "cpsave": {
      const pid = ctx.session.priceProductId ?? "";
      const uid = ctx.session.priceUserId ?? "";
      const amt = ctx.session.priceAmountMinor ?? 0;
      const channel = (ctx.session.priceChannel ?? "BOTH") as PriceChannel;
      const permanent = id === "P";
      if (!pid || !uid || amt <= 0) { await sendPanel(ctx, true); return; }
      await setUserPrice(uid, pid, amt, channel, undefined, permanent);
      const label = ctx.session.priceUserLabel ?? "customer";
      ctx.session.priceProductId = ctx.session.priceUserId = ctx.session.priceUserLabel = undefined;
      ctx.session.priceAmountMinor = undefined;
      ctx.session.priceChannel = undefined;
      // Through flash() rather than its own message, so the confirmation and the
      // updated list arrive together as ONE new page — and the screens that led
      // here stay in the chat instead of being edited away.
      flash(ctx, `✅ Set ${escapeHtml(label)}'s price to <b>${(amt / 100).toFixed(2)}</b> (${chLabel(channel)}) — ${permanent ? "🔒 permanent" : "⏳ until it sells out"}.`);
      await customPriceView(ctx, pid);
      return;
    }
    case "cpperm": {
      const [uid, ch] = id.split("~");
      const pid = ctx.session.admProductId ?? "";
      const channel = (ch === "D" ? "DIRECT" : ch === "A" ? "API" : "BOTH") as PriceChannel;
      if (!uid || !pid) { await ctx.reply("That screen expired — open the product again."); return; }
      const rows = await listProductUserPrices(pid);
      const cur = rows.find((r) => r.userId === uid && r.channel === channel);
      await setUserPricePermanent(uid, pid, channel, !(cur?.permanent ?? false));
      await customPriceView(ctx, pid);
      return;
    }
    case "cprm": {
      const [uid, ch] = id.split("~");
      const pid = ctx.session.admProductId ?? "";
      const channel = ch === "D" ? "DIRECT" : ch === "A" ? "API" : "BOTH";
      if (uid && pid) { await removeUserPrice(uid, pid, channel as PriceChannel); await customPriceView(ctx, pid); }
      else await ctx.reply("That screen expired — open the product again.");
      return;
    }

    // Delivering by hand = delivering on someone's word. The rail itself is
    // asked first (the chain / NOWPayments / the Binance account). If it has
    // NOT seen the money, its answer is shown and the delivery needs a second,
    // deliberate tap — "confirm2" / "approve2" — which is put on record.
    case "confirm":
    case "approve": {
      const ev = await orderPaymentEvidence(id).catch(() => null);
      if (ev?.risky) {
        await ctx.reply(
          [
            ev.verdict === "pending" ? "⏳ <b>This payment is not final yet</b>" : ev.verdict === "short" ? "⚠️ <b>Less than the full amount has arrived</b>" : "🛑 <b>No money has arrived for this order</b>",
            "",
            ...ev.lines,
            "",
            "A screenshot, a transaction link or \"it shows in my wallet\" is not a payment — fake tokens and unconfirmed transfers produce all three.",
            ev.verdict === "pending" ? "It will be delivered automatically the moment it is final." : "If the customer really paid, it will be delivered automatically when the money arrives.",
          ].join("\n"),
          {
            parse_mode: "HTML", link_preview_options: { is_disabled: true },
            reply_markup: new InlineKeyboard()
              .add(sbtn("✖️ Don't deliver", cb("adm", "ord", id), "success")).row()
              .add(sbtn("⚠️ Deliver anyway — I checked myself", cb("adm", action === "confirm" ? "confirm2" : "approve2", id), "danger")),
          },
        );
        return;
      }
      try {
        const r = await confirmManualPayment(id);
        if (action === "approve") await ctx.editMessageText(`✅ <b>Approved & delivered</b> ${r.delivered} item(s).`, { parse_mode: "HTML" }).catch(() => undefined);
        else await ctx.reply(`✅ Payment confirmed — delivered ${r.delivered} item(s).`);
      } catch {
        await ctx.reply(action === "approve" ? "⚠️ Could not approve (already processed or no stock)." : "⚠️ Could not confirm (already processed or no stock).");
      }
      if (action === "confirm") return orderView(ctx, id);
      return;
    }
    case "confirm2":
    case "approve2": {
      const ev = await orderPaymentEvidence(id).catch(() => null);
      try {
        const r = await confirmManualPayment(id);
        await recordPaymentOverride(id, `telegram:${ctx.from?.id ?? ""}`, ev);
        await ctx.editMessageText(`⚠️ <b>Delivered by hand</b> — ${r.delivered} item(s), although the payment rail had not seen the money. Recorded in the audit log.`, { parse_mode: "HTML" }).catch(() => undefined);
      } catch {
        await ctx.reply("⚠️ Could not confirm (already processed or no stock).");
      }
      return;
    }
    case "payev": {
      const ev = await orderPaymentEvidence(id).catch(() => null);
      const head = !ev || ev.lines.length === 0 ? "ℹ️ This payment method has nothing to look up automatically — check it in the payment app."
        : ev.verdict === "paid" ? "✅ <b>The money is there.</b>" : ev.verdict === "pending" ? "⏳ <b>Visible, not final yet.</b>" : ev.verdict === "short" ? "⚠️ <b>Less than the full amount has arrived.</b>" : ev.verdict === "nothing" ? "🛑 <b>No money has arrived.</b>" : "❓ <b>Could not be checked just now.</b>";
      await ctx.reply([head, "", ...(ev?.lines ?? [])].join("\n").trim(), {
        parse_mode: "HTML", link_preview_options: { is_disabled: true },
        reply_markup: new InlineKeyboard().text("◀️ Order", cb("adm", "ord", id)),
      });
      return;
    }
    case "reject": {
      const r = await rejectManualOrder(id);
      await ctx.editMessageText(r.ok ? `❌ <b>Rejected</b> — ${r.orderNumber}. Buyer notified.` : "Order not found or already handled.", { parse_mode: "HTML" }).catch(() => undefined);
      return;
    }
    case "cancel": {
      await adminCancelOrder(id);
      flash(ctx, "✖️ Order cancelled.");
      return ordersView(ctx, true);
    }
    case "txn": {
      ctx.session.awaiting = "admin_txnid";
      ctx.session.admOrderId = id;
      await ctx.reply("🔎 Send the Binance <b>Order ID</b> to verify this order:", { parse_mode: "HTML" });
      return;
    }
    case "pactive": {
      await setProductStatus(id, "ACTIVE");
      const ann = await announceProduct(id, { createdById: "bot-admin", force: true });
      // One banner, not two chat bubbles saying the same thing.
      flash(ctx, `👁 <b>Now visible</b> — customers can see and buy this product.${ann.announced ? ` 📣 Notified ${ann.targets ?? 0} users with a ⚡ Buy Now button.` : ""}`);
      return productView(ctx, id);
    }
    case "ppause": { await setProductStatus(id, "PAUSED"); flash(ctx, "🙈 Hidden — customers can no longer see or buy this product."); return productView(ctx, id); }
    case "announce": {
      const r = await announceProduct(id, { createdById: "bot-admin", force: true });
      flash(ctx, r.announced ? `📣 Announced to ${r.targets ?? 0} users.` : "⚠️ Product must be ACTIVE to announce.");
      return productView(ctx, id);
    }
    case "sale": {
      ctx.session.awaiting = "admin_flashsale";
      ctx.session.admProductId = id;
      await ctx.reply("🔥 Send: <b>&lt;percent&gt; &lt;hours&gt;</b>  (e.g. <code>20 48</code> = 20% off for 48 h). Send <code>0</code> for hours to run until you stop it.", { parse_mode: "HTML" });
      return;
    }
    case "saleoff": { await clearFlashSale(id); flash(ctx, "🔥 Sale ended."); return productView(ctx, id); }
    case "pbulk":
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_bulk";
      await askStep(ctx, [
        "📦 <b>Bulk discounts</b>",
        "",
        "One tier per line — either a <b>% off</b> or a <b>fixed price per unit</b>:",
        "",
        "<code>10 5%</code>  → 5% off each unit from 10",
        "<code>20 8%</code>  → 8% off each unit from 20",
        "<code>10 $2.5</code>  → from 10, each costs <b>$2.50</b>",
        "<code>50 ₹180</code>  → from 50, each costs <b>₹180</b>",
        "",
        "You can mix them. A plain number (<code>10 5</code>) means percent. A fixed price stays put when the normal price changes, and never goes above it.",
        "",
        "Send <code>off</code> to remove them all.",
      ].join("\n"));
      return;
    case "pdel": {
      const kb = new InlineKeyboard()
        .add(sbtn("🗑 Yes, delete", cb("adm", "pdely", id), "danger")).row()
        .text("◀️ No, keep it", cb("adm", "prod", id));
      await show(ctx, "⚠️ Delete this product? It will be removed from the shop.", kb, true);
      return;
    }
    case "pdely": {
      await adminDeleteProduct(id);
      flash(ctx, "🗑 Product deleted.");
      return productsView(ctx);
    }
    case "pwimg": return webImagesView(ctx, id);
    case "pwimgadd":
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_webimg";
      await askStep(ctx, "🌐 Send a <b>photo</b> (or an image file, or an https image link) for this product's <b>website</b> page. Send several, one by one — up to 8. The first one is the main picture.");
      return;
    case "pwimgbot": {
      const { botImage } = await getProductWebImages(id);
      if (botImage) { const r = await addProductWebImage(id, botImage); flash(ctx, r.ok ? "✅ Bot image added to the website." : `⚠️ ${r.reason ?? "Could not add it"}.`); }
      return webImagesView(ctx, id);
    }
    case "pwimgmain":
    case "pwimgrm": {
      const [pid, idx] = id.split("~");
      if (!pid) return;
      await editProductWebImages(pid, action === "pwimgmain" ? "main" : "remove", Number.parseInt(idx ?? "0", 10) || 0);
      flash(ctx, action === "pwimgmain" ? "⭐ Main picture changed." : "🗑 Image removed.");
      return webImagesView(ctx, pid);
    }
    case "pwimgclr":
      await editProductWebImages(id, "clear");
      flash(ctx, "🧹 Website images cleared — the website shows the bot image.");
      return webImagesView(ctx, id);
    case "pimg": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_image";
      await askStep(ctx, "🖼 <b>Set product image</b>\nSend a <b>photo</b> now, or paste an <b>image URL</b>:");
      return;
    }
    case "pname": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_editname";
      await askStep(ctx, "✏️ Send the new <b>product name</b>:");
      return;
    }
    case "pdesc": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_editdesc";
      await askStep(ctx, "✏️ Send the new <b>description</b> (one feature per line looks best):");
      return;
    }
    case "chans": return channelsView(ctx);
    case "wshop": return webShopAdminView(ctx);
    case "wshoptog": { await setWebShopEnabled(!(await getWebShopEnabled())); return webShopAdminView(ctx); }
    case "wmail": return webMailView(ctx);
    case "wmgmail":
      ctx.session.awaiting = "admin_mail_gmail";
      await askStep(ctx, "⚡ <b>Gmail</b>\n\nSend two lines:\n<code>yourname@gmail.com\nabcd efgh ijkl mnop</code>\n\nThe 2nd line is a Gmail <b>App Password</b> (Google Account → Security → 2-Step Verification → App passwords) — not your normal password. I delete your message right after reading it.");
      return;
    case "wmsmtp":
      ctx.session.awaiting = "admin_mail_smtp";
      await askStep(ctx, "🏢 <b>Your SMTP</b>\n\nSend five lines:\n<code>smtp.yourhost.com\n465\nlogin@yourshop.com\npassword\nno-reply@yourshop.com</code>\n\nHost, port (465 or 587), login, password, and the address customers see. Examples: Zoho <code>smtp.zoho.in</code> · Hostinger <code>smtp.hostinger.com</code> · Brevo <code>smtp-relay.brevo.com</code> (587). I delete your message right after reading it.");
      return;
    case "fxv": return effectsView(ctx);
    case "fxset": {
      const [what, val] = args;
      if (what === "s") await setStartEffect({ effect: val as never });
      else if (what === "d") await setStartEffect({ onDelivery: val as never });
      else if (what === "e") await setStartEffect({ every: val === "1" });
      flash(ctx, "✅ Saved");
      return effectsView(ctx);
    }
    case "fxtry": {
      const fx = await getStartEffect();
      const k = fx.effect !== "off" ? fx.effect : fx.onDelivery !== "off" ? fx.onDelivery : "party";
      await ctx.answerCallbackQuery().catch(() => undefined);
      const m = await ctx.reply(MESSAGE_EFFECTS[k].emoji, { message_effect_id: effectId(k) }).catch((e: unknown) => {
        flash(ctx, `Telegram refused the effect: ${String((e as { description?: string })?.description ?? e).slice(0, 80)}`);
        return undefined;
      });
      if (m && ctx.chat) { const chatId = ctx.chat.id; const t = setTimeout(() => { void ctx.api.deleteMessage(chatId, m.message_id).catch(() => undefined); }, 8_000); t.unref?.(); }
      return effectsView(ctx);
    }
    case "wmdirect": {
      ctx.session.awaiting = "admin_mail_direct";
      const cur = await loadMailSettings(true);
      await askStep(ctx, [
        "📮 <b>Direct email from this server</b>",
        "",
        "Send the sender address (on your domain), optionally with a name:",
        `<code>${escapeHtml(loadConfig().STORE_NAME.replace(/[<>"]/g, ""))} &lt;no-reply@yourshop.com&gt;</code>`,
        "",
        "The server makes its own DKIM signing key (kept encrypted), then shows the exact DNS records to add. No password needed.",
        cur.mode === "direct" ? `\nNow: <code>${escapeHtml(cur.from)}</code> — the DKIM key stays the same if you change the address.` : "",
      ].filter(Boolean).join("\n"));
      return;
    }
    case "wmdirdns": {
      const d = await directMailDnsRecords().catch(() => null);
      if (!d) { flash(ctx, "Set up 📮 Direct first."); return webMailView(ctx); }
      const ptr = d.ip ? await serverPtr(d.ip) : [];
      const ptrOk = ptr.some((h) => h.replace(/\.$/, "").toLowerCase() === d.helo);
      const kb2 = new InlineKeyboard().text("🔎 Check DNS now", cb("adm", "wmdns")).text("📨 Test", cb("adm", "wmtest")).row().text("◀️ Back", cb("adm", "wmail"));
      await show(ctx, [
        `📋 <b>DNS for direct email — ${escapeHtml(d.domain)}</b>`,
        "",
        "Add these in the domain's DNS (Hostinger → Domains → DNS / Nameservers):",
        "",
        `1️⃣ <b>SPF</b> — type TXT, name <code>@</code>\n<code>${escapeHtml(d.spf)}</code>`,
        `<i>(only one SPF per domain — if one exists, edit it)</i>`,
        "",
        `2️⃣ <b>DKIM</b> — type TXT, name <code>${escapeHtml(d.dkimName)}</code>\n<code>${escapeHtml(d.dkimValue)}</code>`,
        "",
        `3️⃣ <b>DMARC</b> — type TXT, name <code>_dmarc</code>\n<code>${escapeHtml(d.dmarc)}</code>`,
        "",
        `4️⃣ <b>Reverse DNS (PTR)</b> of the server IP <code>${escapeHtml(d.ip ?? "?")}</code> → <code>${escapeHtml(d.helo)}</code>`,
        ptrOk ? "✅ already set" : `❌ now: <code>${escapeHtml(ptr.join(", ") || "none")}</code> — set it in the VPS panel (Hostinger → VPS → Settings → PTR record). Gmail/Outlook want this.`,
        "",
        "Also: the server must be allowed to send on <b>port 25</b> — 📨 Test tells you at once.",
      ].join("\n"), kb2, true);
      return;
    }
    case "wmresend":
      ctx.session.awaiting = "admin_mail_resend";
      await askStep(ctx, "🌐 <b>Resend</b> (resend.com — free 3 000 emails/month)\n\nAdd and verify your domain there first, then send two lines:\n<code>re_xxxxxxxxxxxx\nno-reply@yourshop.com</code>\n\nAPI key, and an address on the verified domain. I delete your message right after reading it.");
      return;
    case "wmtest":
      ctx.session.awaiting = "admin_mail_test";
      await askStep(ctx, "📨 Send the email address to send a test to:");
      return;
    case "wmdns": {
      const r = await checkMailDomain().catch(() => null);
      if (!r) { flash(ctx, "Set up email first."); return webMailView(ctx); }
      const kb2 = new InlineKeyboard().text("🔄 Check again", cb("adm", "wmdns")).row().text("◀️ Back", cb("adm", "wmail"));
      if (r.freeMailbox) {
        await show(ctx, `🔎 <b>${escapeHtml(r.domain)}</b>\n\n✅ A free mailbox (Gmail etc.) — its provider already signs your mail with SPF, DKIM and DMARC. Nothing to add in DNS.\n\n<i>Want mail from your own domain (no-reply@yourshop.com)? Use 🏢 My domain / other SMTP, then check again.</i>`, kb2, true);
        return;
      }
      const L: string[] = [`🔎 <b>DNS check — ${escapeHtml(r.domain)}</b> (${escapeHtml(r.provider)})`, ""];
      L.push(r.spf.ok ? `✅ <b>SPF</b> <code>${escapeHtml(r.spf.found ?? "")}</code>` : `❌ <b>SPF</b> ${r.spf.found ? `is <code>${escapeHtml(r.spf.found)}</code> — change it to:` : "missing — add:"}\n   TXT  <code>@</code>  <code>${escapeHtml(r.spf.want)}</code>`);
      L.push(r.dkim.ok ? `✅ <b>DKIM</b> found (${r.dkim.found.map((x) => `${escapeHtml(x)}._domainkey`).join(", ")})` : `❌ <b>DKIM</b> missing.\n   ${escapeHtml(r.dkim.hint)}`);
      L.push(r.dmarc.ok ? `✅ <b>DMARC</b> <code>${escapeHtml(r.dmarc.found ?? "")}</code>` : `❌ <b>DMARC</b> missing — add:\n   TXT  <code>_dmarc</code>  <code>${escapeHtml(r.dmarc.want)}</code>`);
      L.push("", "Add them in your domain's DNS (Cloudflare, Hostinger, GoDaddy…). Changes can take up to an hour — then 🔄 Check again. All three ✅ = your login codes land in the inbox, not spam.", "<i>Only one SPF record is allowed per domain — edit the existing one instead of adding a second.</i>");
      await show(ctx, L.join("\n"), kb2, true);
      return;
    }
    case "wmgoogle":
      ctx.session.awaiting = "admin_google_keys";
      await askStep(ctx, "🔑 <b>Google login keys</b>\n\nGoogle Cloud console → APIs & Services → Credentials → <b>Create OAuth client ID</b> (Web application). Add the redirect URI shown on the previous screen. Then send two lines:\n<code>1234567890-abc.apps.googleusercontent.com\nGOCSPX-xxxxxxxxxxxx</code>\n\nClient ID and Client secret. I delete your message right after reading it.");
      return;
    case "wmdel":
      await saveMailSettings({ mode: "none" });
      flash(ctx, "🗑 Email settings removed (.env values still apply if you set them).");
      return webMailView(ctx);
    case "wmgdel":
      await saveGoogleCreds(null);
      flash(ctx, "🗑 Google keys removed.");
      return webMailView(ctx);
    case "wshoplink": {
      const url = webShopUrl();
      if (url) { await setShopWebsite(url); flash(ctx, "✅ The 🌐 buttons in the bot (menu, quick bar, every product) now open the web shop."); }
      return webShopAdminView(ctx);
    }
    case "chfj": {
      const c = await getChannelsConfig();
      await setChannelsConfig({ forceJoin: !c.forceJoin });
      return channelsView(ctx);
    }
    case "chfeedmj": {
      const c = await getChannelsConfig();
      await setChannelsConfig({ feedMustJoin: !c.feedMustJoin });
      return channelsView(ctx);
    }
    case "chprice": {
      const c = await getChannelsConfig();
      await setChannelsConfig({ feedShowPrice: !c.feedShowPrice });
      return channelsView(ctx);
    }
    case "chfeemo": return feedEmojiView(ctx);
    case "chtest": {
      // Each chat the gate uses: can the bot see who joined? (and why not)
      const c = await getChannelsConfig();
      const chats = [...c.mustJoin.map((x) => ({ x, kind: "🔒 must-join" })), ...c.orderFeed.map((x) => ({ x, kind: c.feedMustJoin ? "🔔 order feed (must-join)" : "🔔 order feed" }))];
      const me = ctx.from?.id ?? 0;
      const lines: string[] = ["🧪 <b>Join check — test</b>", ""];
      for (const { x, kind } of chats) {
        let role = "not in it";
        let canInvite = false;
        try {
          const bm = await ctx.api.getChatMember(x.chatId, ctx.me.id);
          role = bm.status;
          canInvite = bm.status === "creator" || (bm as { can_invite_users?: boolean }).can_invite_users === true;
        } catch (e) { role = `can't open it (${String((e as { description?: string })?.description ?? e).slice(0, 60)})`; }
        let read = "";
        try {
          const m = await ctx.api.getChatMember(x.chatId, me);
          read = `✅ can see members (you: ${m.status})`;
        } catch (e) {
          read = `❌ can't see members — ${String((e as { description?: string })?.description ?? e).slice(0, 80)}`;
        }
        const admin = role === "administrator" || role === "creator";
        const verdict = admin && read.startsWith("✅") && x.link
          ? "🟢 <b>Works</b>"
          : !admin ? "🔴 <b>Make the bot an ADMIN here</b> (with “Add members / Invite users”)"
          : !x.link ? "🟡 <b>No join link</b> — remove and add it again with an invite link"
          : "🔴 <b>Can't check members</b>";
        lines.push(`${x.type === "channel" ? "📢" : "👥"} <b>${escapeHtml(x.title)}</b> · ${kind}`, `   Bot: ${escapeHtml(role)}${admin ? (canInvite ? " · can approve join requests" : " · ⚠️ no “Invite users” right (join requests won't be approved)") : ""}`, `   ${escapeHtml(read)}`, `   ${verdict}`, "");
      }
      lines.push("<i>Joins and leaves are now seen live (the bot needs to be an admin). Private channels with “request to join” links are approved automatically.</i>");
      await show(ctx, lines.join("\n"), new InlineKeyboard().text("🔄 Test again", cb("adm", "chtest")).row().text("◀️ Back", cb("adm", "chans")), true);
      return;
    }
    case "chfeedrate": {
      const c = await getChannelsConfig();
      const i = FEED_RATES.indexOf(c.feedRatePct as (typeof FEED_RATES)[number]);
      await setChannelsConfig({ feedRatePct: FEED_RATES[(i + 1) % FEED_RATES.length] ?? 50 });
      return channelsView(ctx);
    }
    case "chfe": {
      if (!(id in FEED_EMOJI_SLOTS)) return feedEmojiView(ctx);
      ctx.session.feedSlot = id;
      ctx.session.awaiting = "admin_feed_emoji";
      const slot = FEED_EMOJI_SLOTS[id as FeedEmojiSlot];
      await askStep(ctx, `🎨 <b>${slot.label}</b>\n\nSend one emoji for this place — a premium (custom) emoji works too.\nSend <code>-</code> to go back to the default ${slot.def}.`);
      return;
    }
    case "chfeprev": {
      const c = await getChannelsConfig();
      for (const t of sampleFeedTexts(c)) {
        await ctx.reply(t, { parse_mode: "HTML" }).catch(() => ctx.reply(t.replace(/<[^>]+>/g, "")).catch(() => undefined));
      }
      flash(ctx, "👁 Preview sent below.");
      return;
    }
    case "chfereset":
      await setChannelsConfig({ feedEmoji: {} });
      flash(ctx, "♻️ Feed emoji reset.");
      return feedEmojiView(ctx);
    case "chadd": {
      ctx.session.chanKind = id === "feed" ? "orderFeed" : "mustJoin";
      ctx.session.awaiting = "admin_chan_add";
      await askStep(ctx, [
        id === "feed" ? "🔔 <b>Add an order-feed channel / group</b>" : "🔒 <b>Add a must-join channel / group</b>",
        "",
        "1️⃣ Add this bot to it — in a <b>channel</b> make it an <b>admin</b> (it needs that to " + (id === "feed" ? "post" : "see who joined") + ").",
        "2️⃣ Then send me one of:",
        "• its <b>@username</b> or <b>t.me/…</b> link (public chats)",
        "• <b>forward any post</b> from the channel here",
        "• for a private chat: its id and invite link, e.g. <code>-1001234567890 https://t.me/+AbCd…</code>",
      ].join("\n"));
      return;
    }
    case "chrm": {
      const [kind, chatId] = id.split("~");
      if (chatId) await removeLinkedChat(kind === "f" ? "orderFeed" : "mustJoin", chatId);
      flash(ctx, "🗑 Removed.");
      return channelsView(ctx);
    }
    case "site": {
      const cur = await getShopWebsite();
      ctx.session.awaiting = "admin_site";
      await askStep(ctx, [
        "🌐 <b>Your website</b>",
        "Shown as <b>🌐 Shop on our website</b> in the menu, in the quick bar, and on every product that has no link of its own.",
        cur ? `\nNow: ${escapeHtml(cur)}` : "\nNot set.",
        "\nSend the link (e.g. <code>https://yourshop.com</code>), or <code>-</code> to remove it.",
      ].join("\n"));
      return;
    }
    case "picon": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_icon";
      await askStep(ctx, [
        "😀 <b>Premium emoji for this product</b>",
        "",
        "Send <b>one premium emoji</b> from your Telegram Premium emoji keyboard. It appears before the product's name on its page and in <b>every notification</b> about it — new product, restock, flash sale, bulk deal, price change and the order feed.",
        "",
        "Send <code>-</code> to remove it.",
        "",
        "<i>The icons inside notifications (📣 🆕 🚀 🔥 💥 …) are set once for the whole bot in 🎨 Custom Emoji → 🎯 Fix icons.</i>",
      ].join("\n"));
      return;
    }
    case "psite": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_site";
      const own = await getProductWebsite(id).catch(() => null);
      await askStep(ctx, [
        "🌐 <b>Website buy link for this product</b>",
        "Customers see <b>🌐 Buy on our website</b> on this product and land on this page.",
        own ? `\nNow: ${escapeHtml(own)}` : "\nNow: the shop's website (if set).",
        "\nSend the product's link, or <code>-</code> to use the shop's website.",
      ].join("\n"));
      return;
    }
    case "phow":
    case "pterms": {
      const section = action === "phow" ? "howto" : "terms";
      const [own, defs] = await Promise.all([getProductSections(id), getProductSectionDefaults()]);
      const cur = section === "howto" ? own.howto : own.terms;
      const def = section === "howto" ? defs.howto : defs.terms;
      ctx.session.admProductId = id;
      ctx.session.awaiting = section === "howto" ? "admin_p_howto" : "admin_p_terms";
      const label = section === "howto" ? "📋 <b>How to use</b>" : "📜 <b>Terms &amp; Conditions</b>";
      await askStep(ctx, [
        `${label} — shown on the product page under the description, as its own card.`,
        "",
        cur === PRODUCT_SECTION_OFF
          ? "Now: <b>hidden</b> on this product."
          : cur
            ? `Now (this product):\n<blockquote>${escapeHtml(cur.slice(0, 700))}</blockquote>`
            : def ? `Now: the shop default —\n<blockquote>${escapeHtml(def.slice(0, 700))}</blockquote>` : "Now: not set.",
        "",
        section === "howto"
          ? "Send the steps, <b>one per line</b> — they are numbered for you:\n<code>Enter the email address\nEnter the password\nUse the 2FA key to get the OTP\nEnter the OTP and log in</code>"
          : "Send the terms, <b>one per line</b> — each gets a bullet:\n<code>No refund after delivery\nDo not change the password\nWarranty: 25 days</code>",
        "",
        "Bold / premium emoji are kept. Send <code>-</code> to use the shop default, or <code>off</code> to hide it on this product.",
      ].join("\n"));
      return;
    }
    case "defhow":
    case "defterms": {
      const section = action === "defhow" ? "howto" : "terms";
      const defs = await getProductSectionDefaults();
      const cur = section === "howto" ? defs.howto : defs.terms;
      ctx.session.awaiting = section === "howto" ? "admin_def_howto" : "admin_def_terms";
      await askStep(ctx, [
        section === "howto" ? "📋 <b>How to use — all products</b>" : "📜 <b>Terms &amp; Conditions — all products</b>",
        "Shown on every product page that has no text of its own (a product can override it or hide it from its own screen).",
        cur ? `\nCurrent:\n<blockquote>${escapeHtml(cur.slice(0, 900))}</blockquote>` : "\nNone set yet.",
        "\nSend the text, <b>one point per line</b>, or <code>-</code> to clear.",
      ].join("\n"));
      return;
    }
    case "pguide": {
      ctx.session.admProductId = id;
      ctx.session.awaiting = "admin_p_guide";
      await askStep(ctx, "📄 Send the <b>delivery instructions</b> for this product (shown with the key on delivery). Send <code>-</code> to clear.");
      return;
    }
    case "keys": return variantsForKeys(ctx, id);
    case "kvdone": {
      ctx.session.awaiting = null;
      ctx.session.admVariantId = undefined;
      await ctx.reply("✅ Stock saved.");
      return sendPanel(ctx, false);
    }
    case "kv": {
      ctx.session.awaiting = "admin_addkeys";
      ctx.session.admVariantId = id;
      await ctx.reply([
        "📦 Paste stock <b>one per line</b> — encrypted and added instantly.",
        "",
        "• License keys: one key per line",
        "• Accounts: <code>id|password</code> per line",
        "• With 2FA: <code>id|password|2fa_secret</code>",
        "",
        "📄 <b>Or upload a .txt file</b> — one item per line, up to 5000. Just send the file here.",
        "",
        "♻️ <b>Already delivered something (e.g. a test order)?</b> Just paste it again — it goes back on sale instead of creating a duplicate.",
      ].join("\n"), { parse_mode: "HTML" });
      return;
    }
    case "addp": {
      ctx.session.admDraft = {};
      ctx.session.awaiting = "admin_p_name";
      await askStep(ctx, "🆕 <b>New product · Step 1/6</b>\nSend the product <b>name</b>:");
      return;
    }
    case "ptype": {
      const key = args[0] ?? "key";
      ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), type: key };
      await ctx.reply("<b>New product · Step 4/6</b>\nChoose a <b>category</b>:", {
        parse_mode: "HTML",
        reply_markup: await categoryPickKb(),
      });
      return;
    }
    case "pcat": {
      ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), categoryId: id };
      ctx.session.awaiting = "admin_p_priceinr";
      await askStep(ctx, "<b>New product · Step 5/6</b>\nSend the <b>price in INR</b> (₹), e.g. <code>499</code>:");
      return;
    }
    case "pskip": {
      ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), categoryId: undefined };
      ctx.session.awaiting = "admin_p_priceinr";
      await askStep(ctx, "<b>New product · Step 5/6</b>\n(No category — that's fine.)\nSend the <b>price in INR</b> (₹), e.g. <code>499</code>:");
      return;
    }
    case "pnewcat": {
      ctx.session.awaiting = "admin_newcat";
      await askStep(ctx, "Send the <b>new category name</b> (e.g. <code>Streaming</code>):");
      return;
    }
    case "actann": {
      await setProductStatus(id, "ACTIVE");
      const r = await announceProduct(id, { createdById: "bot-admin", force: true });
      await ctx.reply(`🟢 Live!${r.announced ? ` 📣 Announced to ${r.targets ?? 0} users.` : ""}`);
      return productView(ctx, id);
    }
    case "walletadj": {
      ctx.session.awaiting = "admin_wallet_adj";
      await askStep(ctx, "💰 <b>Adjust a wallet</b>\nSend: <code>&lt;telegram id or @username&gt; &lt;amount&gt;</code>\nUse a negative amount to deduct.\nExample: <code>123456789 500</code> or <code>@john -200</code>");
      return;
    }
    case "groups": return groupsView(ctx);
    case "grpdel": { await removePostTarget(id); flash(ctx, "🗑 Removed."); return groupsView(ctx); }
    case "gpost": {
      const n = await postProductToGroups(id);
      flash(ctx, n > 0 ? `📣 Posted to ${n} group(s)/channel(s).` : "No groups registered yet. Open 📣 Groups to add one.");
      return productView(ctx, id);
    }
    case "renew": return renewalView(ctx);
    case "renewtog": { const c = await getRenewalConfig(); await setRenewalConfig({ enabled: !c.enabled }); return renewalView(ctx); }
    case "renewdays": ctx.session.awaiting = "admin_renew_days"; await askStep(ctx, "📅 How many <b>days before expiry</b> should the reminder go out? (1–30)"); return;
    case "renewpct": ctx.session.awaiting = "admin_renew_pct"; await askStep(ctx, "💸 Renewal <b>discount %</b> (0 = no discount, button still offered):"); return;
    case "combo": return comboView(ctx);
    case "combotog": { const c = await getComboConfig(); await setComboConfig({ enabled: !c.enabled }); return comboView(ctx); }
    case "combopct": ctx.session.awaiting = "admin_combo_pct"; await askStep(ctx, "💸 Combo <b>discount %</b> on the whole cart (1–50):"); return;
    case "combomin": ctx.session.awaiting = "admin_combo_min"; await askStep(ctx, "🛒 From how many <b>different products</b> does the combo apply? (2–10)"); return;
    case "risk": return riskView(ctx);
    case "riskorders": ctx.session.awaiting = "admin_risk_orders"; await askStep(ctx, "📦 Maximum <b>orders per customer per 24 hours</b> (0 = unlimited):"); return;
    case "alwaysadm": return alwaysAdminView(ctx);
    case "alwaysset": ctx.session.awaiting = "admin_always_set"; await askStep(ctx, "👑 Send the Telegram <b>@username</b> or numeric <b>id</b> of the account that should always be admin:"); return;
    case "alwaysclr": {
      await setAlwaysAdmin(null);
      await ctx.answerCallbackQuery({ text: "Permanent admin removed" }).catch(() => undefined);
      return alwaysAdminView(ctx);
    }
    case "miniapp": return miniAppView(ctx);
    case "miniappset": {
      await setMiniAppEnabled(id === "1");
      await ctx.answerCallbackQuery({ text: id === "1" ? "Mini App on" : "Mini App off" }).catch(() => undefined);
      return miniAppView(ctx);
    }
    case "riskcap": ctx.session.awaiting = "admin_risk_cap"; await askStep(ctx, "💵 Maximum <b>first order in USD</b> for a new account (0 = off):"); return;
    case "riskhrs": ctx.session.awaiting = "admin_risk_hours"; await askStep(ctx, "⏱ For how many <b>hours</b> does an account count as new? (1–720)"); return;
    case "agents": return agentsView(ctx);
    case "agentadd": ctx.session.awaiting = "admin_agent_add"; await askStep(ctx, "👥 Send the agent's <b>Telegram numeric id</b> (they can see it under 👤 My Account → Your ID):"); return;
    case "agentrm": {
      await setAgents((await listAgents()).filter((x) => x !== id));
      // Their session goes with the listing — a lingering session would be a
      // full-admin one the moment the id is no longer "agent only".
      await getRedis().del(sessionKey(id)).catch(() => undefined);
      await getRedis().srem(BOT_ADMIN_MEMBERS_KEY, id).catch(() => undefined);
      flash(ctx, "✖️ Agent removed and signed out.");
      return agentsView(ctx);
    }
    case "backup": return backupView(ctx);
    case "backuptog": { const c = await getBackupConfig(); await setBackupDaily(!c.daily); return backupView(ctx); }
    case "backupfull": {
      await ctx.reply("💾 Building the full backup… (a few seconds)");
      try {
        const r = await buildFullBackup();
        if (r.bytes > 48 * 1024 * 1024) {
          await ctx.reply(`⚠️ The backup is ${(r.bytes / 1048576).toFixed(1)} MB — over Telegram's 50 MB limit. Download it from the web panel (Features → Shop & backups) instead.`);
          return;
        }
        const tables = Object.keys(r.counts).length;
        const rows = Object.values(r.counts).reduce((a, b) => a + Math.max(0, b), 0);
        await ctx.replyWithDocument(new InputFile(r.gz, r.filename), {
          caption: `💾 Full backup — ${tables} tables, ${rows.toLocaleString("en-US")} rows (${(r.rawBytes / 1048576).toFixed(1)} MB unpacked).\nEncrypted fields need ENCRYPTION_MASTER_KEY. Keep this file private.`,
        });
      } catch (e) {
        await ctx.reply(`❌ Backup failed: ${escapeHtml(e instanceof Error ? e.message : String(e))}`, { parse_mode: "HTML" });
      }
      return;
    }
    case "backupnow": {
      await ctx.reply("💾 Building the backup…");
      try {
        const r = await sendBackup("manual");
        await ctx.reply(`✅ Backup sent (${(r.bytes / 1024).toFixed(0)} KB). Check the admin alert chat.`);
      } catch (e) {
        await ctx.reply(`❌ Backup failed: ${escapeHtml(e instanceof Error ? e.message : String(e))}`, { parse_mode: "HTML" });
      }
      return;
    }
    case "faq": return faqAdminView(ctx);
    case "faqadd": ctx.session.awaiting = "admin_faq_q"; await askStep(ctx, "❓ Send the <b>question</b> as customers would ask it (e.g. <code>How do I log in?</code>):"); return;
    case "faqrm": await removeFaq(id); flash(ctx, "✖️ Removed."); return faqAdminView(ctx);
    case "tm": return terminalView(ctx);
    case "tmtg": {
      const next = await toggleTerminalChain(id);
      const on = next.enabled.includes(id);
      flash(ctx, on ? (next.payout[id] ? "✅ Network on." : "✅ Network on — now set its 🏦 payout address to go live.") : "☐ Network off.");
      return terminalView(ctx);
    }
    case "tmpay": {
      ctx.session.tmChain = id;
      ctx.session.awaiting = "admin_tm_payout";
      const c = TERMINAL_CHAINS.find((x) => x.code === id);
      await askStep(ctx, `🏦 <b>Payout address — ${escapeHtml(c?.asset ?? id)} on ${escapeHtml(c?.chainLabel ?? id)}</b>\nSend the address swept funds should go to (e.g. your Trust Wallet <b>${escapeHtml(c?.asset ?? "")}</b> receive address on <b>${escapeHtml(c?.chainLabel ?? "")}</b>).\n⚠️ Wrong network = lost funds. Double-check.`);
      return;
    }
    case "tmnew": {
      if (await hasTerminalSeed()) { flash(ctx, "A seed already exists."); return terminalView(ctx); }
      const words = await createTerminalSeed();
      await ctx.reply(
        [
          "🆕 <b>Your terminal recovery phrase — write it down NOW</b>",
          "",
          `<code>${escapeHtml(words)}</code>`,
          "",
          "• This is shown <b>once</b>. It restores every payment address and every coin ever received.",
          "• Keep it offline (paper). Anyone with these 12 words controls the money.",
          "• It is stored encrypted on the server (hot wallet) — set a payout address per network so funds are swept out automatically.",
          "",
          "Tap the button below once it is written down — this message is deleted.",
        ].join("\n"),
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("✅ Saved it — delete this message", cb("adm", "tmnewok")) },
      );
      return;
    }
    case "tmnewok":
      await ctx.deleteMessage().catch(() => undefined);
      flash(ctx, "🔐 Seed created. Now turn networks on and set payout addresses.");
      return terminalView(ctx);
    case "tmimport":
      ctx.session.awaiting = "admin_tm_seed";
      await askStep(ctx, "📥 <b>Import recovery phrase</b>\nSend the 12 (or 24) words separated by spaces. The message is deleted immediately after it is read and the phrase is stored encrypted.\n\n⚠️ Prefer a <b>dedicated</b> phrase for the shop, not your personal wallet's.");
      return;
    case "tmgas": {
      await ctx.reply("⛽ Reading gas balances…");
      const rows = await terminalGasReport();
      const text = rows.length === 0
        ? "No chain here needs gas funding."
        : rows.map((g) => `${g.low ? "🔴" : "🟢"} <b>${escapeHtml(g.symbol)}</b> ${escapeHtml(g.balance)}\n<code>${escapeHtml(g.address)}</code>\n<i>${escapeHtml(g.hint)}</i>`).join("\n\n");
      await ctx.reply(`⛽ <b>Gas / main addresses</b>\n\n${text}\n\n<i>SOL, TON and LTC pay their own fee from the swept amount.</i>`, { parse_mode: "HTML" });
      return;
    }
    // 💸 Withdraw: confirm with the amounts and destinations first.
    case "tmsweep": {
      const [waiting, cfgW] = await Promise.all([terminalWaitingTotals(), getTerminalConfig()]);
      if (waiting.length === 0) { flash(ctx, "💰 Nothing is waiting on the terminal right now."); return terminalView(ctx); }
      const lines = waiting.map((w) => `• <b>${w.amount.toFixed(w.amount < 1 ? 6 : 2)} ${escapeHtml(w.asset)}</b> (${escapeHtml(w.label)}) → ${w.payout ? `<code>${escapeHtml(w.payout)}</code>` : "⚠️ <b>no payout address set</b> — set 🏦 first"}`);
      void cfgW;
      await ctx.reply(["💸 <b>Withdraw to your wallet?</b>", "", ...lines, "", "<i>Network fees are paid from the gas balance (BEP20 / Polygon / TRC20) or from the amount (SOL, TON, LTC).</i>"].join("\n"), {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().add(sbtn("✅ Yes, withdraw now", cb("adm", "tmsweepgo"), "success")).row().text("✖️ Cancel", cb("adm", "tm")),
      });
      return;
    }
    case "tmsweepgo": {
      inBackground(ctx, "<b>💸 Withdrawing…</b>", async () => {
        const n = await sweepTerminalNow().catch((e: unknown) => { void e; return -1; });
        const left = await terminalWithdrawBlockers().catch(() => []);
        const back = new InlineKeyboard().text("🔄 Check again", cb("adm", "tmleft")).text("◀️ Terminal", cb("adm", "tm"));
        return {
          text: [
            n < 0 ? "❌ The withdrawal run failed — check 🩺 Logs." : n > 0 ? `✅ <b>${n} transfer(s) sent</b> to your payout wallet(s).` : "⏳ <b>Withdrawal started.</b>",
            "",
            left.length === 0
              ? "Nothing is left on the terminal."
              : ["<b>Still on the terminal:</b>", ...left.map((l) => `• ${escapeHtml(l.asset)} (${escapeHtml(l.label)}) · ${l.payments} payment(s)\n  <i>${escapeHtml(l.note.slice(0, 220))}</i>`)].join("\n"),
            "",
            "<i>BEP20 / Polygon / TRC20 move in two steps — gas first, then the USDT about a minute later. The worker now finishes that on its own for the next 30 minutes; each transfer arrives as an alert. \"needs … for gas\" means: send a little BNB / POL / TRX to that main address (⛽ Gas balances), then tap Withdraw again.</i>",
          ].join("\n"),
          kb: back,
        };
      });
      return;
    }
    case "tmleft": {
      const left = await terminalWithdrawBlockers().catch(() => []);
      await ctx.reply(left.length === 0
        ? "✅ Nothing is left on the terminal — everything reached your payout wallet(s)."
        : ["<b>Still on the terminal:</b>", ...left.map((l) => `• ${escapeHtml(l.asset)} (${escapeHtml(l.label)}) · ${l.payments} payment(s)\n  <i>${escapeHtml(l.note.slice(0, 220))}</i>`)].join("\n"),
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🔄 Check again", cb("adm", "tmleft")).text("💸 Withdraw again", cb("adm", "tmsweepgo")) });
      return;
    }
    case "tmrecheck": {
      inBackground(ctx, "<b>🔎 Re-checking customer payments on-chain…</b>", async () => {
        const r = await recheckTerminalPayments(14);
        return {
          text: [
            "🔎 <b>Re-check done</b>",
            "",
            `Looked at <b>${r.checked}</b> unsettled payment(s) from the last 14 days.`,
            `✅ <b>${r.paid}</b> found paid and settled (order delivered / wallet credited).`,
            r.partial ? `⚠️ <b>${r.partial}</b> paid short — the customer was told what is missing.` : "",
            r.repaired ? `💰 <b>${r.repaired}</b> already-paid top-up(s) / order(s) that were never credited — credited now.` : "",
            r.failed ? `❌ <b>${r.failed}</b> could not be read from the network — try again in a few minutes.` : "",
            "",
            "<i>Money that is in stays on the terminal's addresses until you tap 💸 Withdraw (auto-transfer is off).</i>",
          ].filter(Boolean).join("\n"),
          kb: new InlineKeyboard().add(sbtn("💸 Withdraw to my wallet now", cb("adm", "tmsweep"), "success")).row().text("◀️ Terminal", cb("adm", "tm")),
        };
      });
      return;
    }
    case "tmsafe": {
      inBackground(ctx, "<b>🛡 Asking every data provider…</b>", async () => {
        const r = await terminalSafetyReport();
        const blocks = r.chains.map((c) => {
          const rows = c.providers.length === 0
            ? ["  <i>one provider only — each payment is confirmed by it twice, a minute apart</i>"]
            : c.providers.map((p) => `  ${p.answers && p.atTip ? "🟢" : p.answers ? "🟡" : "🔴"} ${escapeHtml(p.source)} — ${!p.answers ? escapeHtml(p.note ?? "no answer") : `${p.atTip ? "up to date" : escapeHtml(p.note ?? "behind")}${p.provesFinal ? ", shows final state" : ", cannot show final state"}`}`);
          const verdict = c.providers.length === 0 ? "" : c.usable >= 2 ? `✅ ${c.usable} independent providers — every payment is confirmed by two of them`
            : c.usable === 1 ? "⚠️ only 1 provider answering — payments are confirmed by it twice, a minute apart" : "🔴 no provider answering — payments on this network wait until one does";
          return [`<b>${escapeHtml(c.asset)} · ${escapeHtml(c.label)}</b>`, ...(c.token ? [`  only this contract counts: <code>${escapeHtml(c.token)}</code>`] : ["  only the native coin counts — tokens sent to the address are ignored"]), ...rows, ...(verdict ? [`  ${verdict}`] : [])].join("\n");
        });
        return {
          text: [
            "🛡 <b>Payment safety</b>",
            "",
            "A crypto payment is delivered only when ALL of this holds:",
            "1️⃣ it is the <b>official</b> coin / contract — a token that only calls itself USDT is ignored",
            "2️⃣ the money is <b>really on the address</b> (the balance is read, not a transaction link)",
            "3️⃣ it is <b>final</b> on the network — unconfirmed or failed transfers never count",
            "4️⃣ it is <b>confirmed twice</b>: by two independent providers, or by one of them again a minute later",
            "5️⃣ <b>no provider that is up to date denies it</b> — if one does, the payment is held and you are told",
            "",
            ...(blocks.length ? blocks : ["<i>No network is live on the terminal.</i>"]),
            "",
            r.veto
              ? "🛑 Provider veto: <b>ON</b> — a payment that an up-to-date provider cannot see is held for you to look at."
              : "⚠️ Provider veto: <b>OFF</b> — an objecting provider is only reported; the payment settles on the main one.",
            "<i>Fake tokens sent to a payment address are reported to you and to the customer automatically.</i>",
          ].join("\n"),
          kb: new InlineKeyboard()
            .text(r.veto ? "⚠️ Turn provider veto OFF" : "🛑 Turn provider veto ON", cb("adm", "tmveto", r.veto ? "0" : "1")).row()
            .text("🔄 Check again", cb("adm", "tmsafe")).text("◀️ Terminal", cb("adm", "tm")),
        };
      });
      return;
    }
    case "tmveto": {
      await setTerminalConfig({ witnessVeto: id === "1" });
      flash(ctx, id === "1" ? "🛑 Provider veto ON — a payment an up-to-date provider cannot see is held for you." : "⚠️ Provider veto OFF — objections are only reported. Turn it back on once the faulty provider is sorted out.");
      return terminalView(ctx);
    }
    case "tmauto": {
      await setTerminalConfig({ autoSweep: id === "1" });
      flash(ctx, id === "1" ? "🔁 Auto-transfer ON — received money moves to your payout wallet automatically." : "✋ Auto-transfer OFF — money stays on the terminal until you tap 💸 Withdraw.");
      return terminalView(ctx);
    }
    case "tmrecent": {
      const rows = await recentTerminalPayments(12);
      const text = rows.length === 0 ? "No terminal payments yet." : rows.map((r) => {
        const c = TERMINAL_CHAINS.find((x) => x.code === r.chain);
        const st = r.status === "PAID" ? "✅" : r.status === "PARTIAL" ? "⚠️" : r.status === "EXPIRED" ? "⌛" : "⏳";
        const sw = r.sweepStatus === "DONE" ? "🧹✓" : r.sweepStatus === "NONE" ? "" : `🧹${r.sweepStatus.toLowerCase()}`;
        return `${st} ${r.kind === "ORDER" ? "order" : "top-up"} · ${escapeHtml(r.expectedAmount)} ${c?.asset ?? r.chain} (${escapeHtml(c?.chainLabel ?? r.chain)}) · got ${escapeHtml(r.receivedAmount)} ${sw}\n<code>${escapeHtml(r.address)}</code>${r.sweepError ? `\n<i>${escapeHtml(r.sweepError.slice(0, 120))}</i>` : ""}`;
      }).join("\n\n");
      await ctx.reply(`📜 <b>Recent terminal payments</b>\n\n${text}`, { parse_mode: "HTML" });
      return;
    }
    case "tmdel":
      await ctx.reply("🗑 <b>Remove the terminal seed?</b>\nNew payments stop at once. Addresses already issued keep working on-chain, but the server can no longer watch or sweep them — make sure everything is swept and you have the phrase backed up.", {
        parse_mode: "HTML",
        reply_markup: new InlineKeyboard().text("🗑 Yes, remove", cb("adm", "tmdelok")).text("✖️ Keep", cb("adm", "tm")),
      });
      return;
    case "tmdelok":
      await removeTerminalSeed();
      flash(ctx, "🗑 Seed removed.");
      return terminalView(ctx);
    case "rails": return railsView(ctx);
    case "railbin": {
      const cur = await getPaymentRails();
      const next = await setPaymentRails({ binanceEnabled: !cur.binanceEnabled });
      flash(ctx, next.binanceEnabled ? "✅ Binance Pay is ON." : "⛔ Binance Pay is OFF — hidden from checkout and wallet.");
      return railsView(ctx);
    }
    case "railupi": {
      const cur = await getPaymentRails();
      const next = await setPaymentRails({ upiEnabled: !cur.upiEnabled });
      flash(ctx, next.upiEnabled ? "✅ UPI is ON." : "⛔ UPI is OFF — hidden from checkout and wallet.");
      return railsView(ctx);
    }
    case "railmax":
      ctx.session.awaiting = "admin_upi_max";
      await askStep(ctx, "🔝 <b>UPI order limit</b>\nSend the maximum order value (₹) that may be paid by UPI, e.g. <code>1999</code>. Bigger orders will only see crypto / Binance.\nSend <code>0</code> for no limit.");
      return;
    case "railblink":
      ctx.session.awaiting = "admin_binance_link";
      await askStep(ctx, "🔗 <b>Binance pay link</b>\nIn the Binance app: <b>Pay → Receive</b> → tap <b>Share</b> (QR code) and copy the link — it looks like <code>https://app.binance.com/qr/…</code> or <code>https://s.binance.com/…</code>.\n\nSend that link here. Customers then get a <b>⚡ Pay in Binance app</b> button and a QR that open Binance with you as the recipient — they only type the exact amount. Website orders are matched automatically by their unique amount (e.g. 1.221 USDT); bot orders are confirmed with the Binance Order ID.");
      return;
    case "railblink0":
      await setPaymentRails({ binancePayLink: null });
      flash(ctx, "🗑 Binance pay link removed.");
      return railsView(ctx);
    case "railmax0":
      await setPaymentRails({ upiMaxMinor: null });
      flash(ctx, "♾ UPI limit removed.");
      return railsView(ctx);
    case "crypto": return cryptoView(ctx);
    case "cryptotg": {
      const next = await toggleCryptoNetwork(id);
      flash(ctx, next.includes(id) ? "✅ Network on." : "☐ Network off.");
      return cryptoView(ctx);
    }
    case "npkey":
      ctx.session.awaiting = "admin_np_key";
      await askStep(ctx, "🔑 <b>NOWPayments · step 1/2</b>\nSend your NOWPayments <b>API key</b> (account.nowpayments.io → Store settings → API keys). Your messages are deleted after.");
      return;
    case "nptest": {
      await ctx.reply("🧪 Testing NOWPayments…");
      const r = await testNowPayments();
      await ctx.reply(r.ok ? `✅ ${escapeHtml(r.detail)}` : `❌ NOWPayments failed:\n<code>${escapeHtml(r.detail)}</code>\n\nCheck the API key, and that the coins are enabled on your NOWPayments account.`, { parse_mode: "HTML" });
      return cryptoView(ctx);
    }
    case "npclear":
      await clearNowPaymentsCreds();
      flash(ctx, "🗑 NOWPayments keys removed — the crypto button is hidden until new keys are set.");
      return cryptoView(ctx);
    case "binapi":
      ctx.session.awaiting = "admin_binance_key";
      await askStep(ctx, "🔗 <b>Set Binance API</b>\nSend your Binance <b>API Key</b> (read-only key with Pay/Wallet read access). Your messages are deleted after.");
      return;
    case "bintest": {
      await ctx.reply("🧪 Testing Binance API…");
      const r = await testBinanceApi();
      await ctx.reply(r.ok ? `✅ ${r.detail}` : `❌ Binance API failed:\n<code>${escapeHtml(r.detail)}</code>\n\nCommon fixes: enable READ on the key, remove IP restriction (or allow the VPS IP), and make sure the server clock is correct.`, { parse_mode: "HTML" });
      return;
    }
    case "apikeys": return apiKeysView(ctx);
    case "apikpg": return apiKeysView(ctx, Number(id) || 1);
    case "apik": return apiKeyDetailView(ctx, id);
    case "apiks":
      ctx.session.awaiting = "admin_apikey_search";
      await askStep(ctx, "🔎 Send the reseller's <b>@username</b>, name, Telegram ID, or the key's name/prefix:");
      return;
    case "apiksclr":
      ctx.session.apiKeySearch = undefined;
      ctx.session.apiKeyPage = 1;
      return apiKeysView(ctx, 1);
    case "apiup":
      await setApiKeyScopes(id, ["catalog:read", "orders:read", "orders:write", "wallet:read"]);
      flash(ctx, "🛒 Buying + wallet access enabled on that key. It works immediately — no need to regenerate.");
      return apiKeyDetailView(ctx, id);
    case "apiro":
      await setApiKeyScopes(id, ["catalog:read", "orders:read"]);
      flash(ctx, "👀 That key is read-only now — it can see the catalogue and its orders, but can't buy.");
      return apiKeyDetailView(ctx, id);
    case "apirevq": {
      const k = await getApiKeyAdmin(id);
      const kb = new InlineKeyboard()
        .add(sbtn("🗑 Yes, revoke it", cb("adm", "apirevoke", id), "danger"))
        .text("✖️ No", cb("adm", "apik", id));
      await show(ctx, `Revoke the key of <b>${escapeHtml(k?.owner?.label ?? k?.name ?? "this reseller")}</b>?\n\nTheir apps stop working at once. You can re-activate it later.`, kb, true);
      return;
    }
    case "apiprq": {
      const k = await getApiKeyAdmin(id);
      if (!k?.owner) { flash(ctx, "This key has no customer, so there are no selling prices to reset."); return apiKeyDetailView(ctx, id); }
      const kb = new InlineKeyboard()
        .add(sbtn(`♻️ Yes, reset all ${k.sellPrices}`, cb("adm", "apipr", id), "danger"))
        .text("✖️ No", cb("adm", "apik", id));
      await show(ctx, `Reset <b>every</b> selling price <b>${escapeHtml(k.owner.label)}</b> set?\n\nTheir API will show our normal price on all ${k.sellPrices} product(s) again. What they pay us does not change.`, kb, true);
      return;
    }
    case "apipr": {
      const k = await getApiKeyAdmin(id);
      if (!k?.ownerUserId) { flash(ctx, "This key has no customer."); return apiKeyDetailView(ctx, id); }
      const n = await resetResellerSellPrices(k.ownerUserId);
      flash(ctx, `♻️ <b>${n}</b> selling price(s) reset — their API shows our price again.`);
      return apiKeyDetailView(ctx, id);
    }
    case "apireact": {
      const r = await reactivateApiKey(id);
      flash(ctx, r.ok ? "♻️ Key re-activated — it works again right away."
        : r.reason === "OTHER_KEY_ACTIVE" ? "⚠️ This reseller already has another active key. Revoke that one first (one key per reseller)."
        : r.reason === "EXPIRED" ? "⌛ That key has expired — create a new one instead."
        : "That key no longer exists.");
      return apiKeyDetailView(ctx, id);
    }
    case "apinew": {
      ctx.session.awaiting = "admin_api_name";
      await askStep(ctx, "🔑 <b>New API key</b>\nSend a <b>name</b> for it (e.g. <code>Acme Integration</code>):");
      return;
    }
    case "apiscope": {
      const name = ctx.session.admApiName ?? "API key";
      ctx.session.admApiName = undefined;
      const preset = args[0] ?? "cat";
      const scopes =
        preset === "all" ? ["catalog:read", "orders:read", "analytics:read"]
        : preset === "catord" ? ["catalog:read", "orders:read"]
        : ["catalog:read"];
      const created = await createApiKey({ name, scopes });
      await ctx.reply(
        [
          "✅ <b>API key created</b> — copy it now, it won't be shown again:",
          "",
          `<code>${created.apiKey}</code>`,
          "",
          `Scopes: ${scopes.join(", ")}`,
          "Send it as the <code>X-API-Key</code> header.",
        ].join("\n"),
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("🔑 API keys", cb("adm", "apikeys")).text("🏠 Panel", cb("adm", "home")) },
      );
      return;
    }
    case "apirevoke": {
      await revokeApiKey(id);
      flash(ctx, "🔑 Key revoked.");
      return apiKeyDetailView(ctx, id);
    }
    case "bc": {
      ctx.session.awaiting = "admin_broadcast";
      ctx.session.bcBody = ctx.session.bcBtnText = ctx.session.bcBtnUrl = undefined;
      ctx.session.bcPhoto = undefined;
      await ctx.reply([
        "📢 <b>Broadcast to all users</b>",
        "",
        "Send any of these:",
        "• <b>Text</b> (premium emoji are kept) 🎨",
        "• a <b>photo</b>, a <b>short video</b> or a <b>GIF</b> — with the text as its caption, or send the text after",
        "• a <b>YouTube link</b> inside the text — it shows as a big video preview",
      ].join("\n"), { parse_mode: "HTML" });
      return;
    }
    case "bcprod": return broadcastProductPicker(ctx);
    case "bcpick": {
      const p = await getProductBriefById(id);
      const uname = loadConfig().BOT_USERNAME;
      if (p && uname) { ctx.session.bcBtnText = "⚡ Buy Now"; ctx.session.bcBtnUrl = `https://t.me/${uname}?start=p_${p.slug}`; }
      return finishBroadcast(ctx);
    }
    case "bcmenu": {
      const uname = loadConfig().BOT_USERNAME;
      if (uname) { ctx.session.bcBtnText = "🏠 Open Store"; ctx.session.bcBtnUrl = `https://t.me/${uname}?start=menu`; }
      return finishBroadcast(ctx);
    }
    case "bcsend": ctx.session.awaiting = null; return finishBroadcast(ctx);
    case "salenophoto": {
      if (ctx.session.saleDraft) ctx.session.saleDraft = { ...ctx.session.saleDraft, photo: undefined };
      flash(ctx, "🗑 Image removed — the sale will send as text.");
      return sendPanel(ctx, true);
    }
    case "bcnophoto": {
      ctx.session.bcPhoto = undefined;
      flash(ctx, "🗑 Photo removed — the broadcast will send as text.");
      return sendPanel(ctx, true);
    }
    case "webpass":
      ctx.session.awaiting = "admin_web_email";
      await askStep(ctx, "🔐 <b>Reset web admin login</b>\nSend the <b>email</b> for the web panel login (e.g. <code>you@gmail.com</code>):");
      return;
    case "chpass":
      ctx.session.awaiting = "admin_newpass";
      await askStep(ctx, "🔑 Send the <b>new</b> admin passcode (at least 6 characters). Keep it private — your message will be deleted after.");
      return;
    case "btns": return renameButtonsView(ctx);
    case "btnedit":
      ctx.session.btnKey = id;
      ctx.session.awaiting = "admin_btn_label";
      await askStep(ctx, `🔤 Send the new label for this button (current: <b>${escapeHtml((await getButtonConfig())[id as ButtonLabelKey]?.label ?? BTN_LABEL_DEFAULTS[id] ?? id)}</b>). Include a premium emoji to set it as the icon 🎨, or send <code>reset</code> for default.`);
      return;
    default:
      return sendPanel(ctx, true);
  }
}

/** Handle admin free-text states. Returns true if the message was consumed. */
export async function handleAdminText(ctx: Ctx, awaiting: NonNullable<Ctx["session"]["awaiting"]>): Promise<boolean> {
  const text = (ctx.message?.text ?? "").trim();

  if (awaiting === "admin_passcode") { await handleAdminPasscode(ctx); return true; }
  if (awaiting === "admin_totp_code") {
    // No session exists yet, so this must run before the isBotAdmin guard below.
    const tgId = ctx.from?.id;
    await ctx.deleteMessage().catch(() => undefined);
    if (tgId === undefined) return true;
    const redis = getRedis();
    const tries = await redis.incr(`botadmin:2fa:${tgId}`);
    if (tries === 1) await redis.expire(`botadmin:2fa:${tgId}`, ATTEMPT_WINDOW_SEC);
    if (tries > MAX_ATTEMPTS) { await ctx.reply("⛔ Too many attempts. Send /admin to start again."); return true; }
    if (!(await checkAdminTotp(text))) {
      ctx.session.awaiting = "admin_totp_code";
      await ctx.reply("❌ That code didn't match. Send the current 6-digit code, or /admin to start again.");
      return true;
    }
    await redis.del(`botadmin:2fa:${tgId}`);
    await grantAdminSession(ctx, tgId);
    return true;
  }
  if (!(await hasPanelSession(ctx.from?.id))) { await ctx.reply("Session expired — send /admin"); return true; }
  if (!AGENT_AWAITING.has(awaiting) && (await isAgentOnly(ctx.from?.id))) { await ctx.reply("Support agents can't do that."); return true; }

  if (awaiting === "admin_txnid") {
    const orderId = ctx.session.admOrderId ?? "";
    ctx.session.admOrderId = undefined;
    const r = await verifyBinanceByTxnId(orderId, text);
    if (r.ok) await ctx.reply(`✅ Verified & delivered — ${r.orderNumber}.`);
    else {
      const msg: Record<string, string> = {
        NOT_FOUND: "❌ That transaction ID wasn't found in your Binance Pay history.",
        AMOUNT_MISMATCH: "❌ The amount for that transaction doesn't match this order.",
        ALREADY_USED: "❌ That transaction was already used for another order.",
        NO_API: "⚠️ Binance API key not set — can't auto-verify. Confirm manually if you've checked it.",
        ORDER_NOT_PENDING: "❌ This order is no longer awaiting payment.",
        TOO_LATE: `❌ That payment is more than ${CLAIM_WINDOW_MIN} minutes old. The reference has to be sent while the payment is fresh — confirm this one by hand after checking Binance.`,
        SESSION_EXPIRED: "❌ This order's payment session has expired. Ask the customer to order again, or confirm by hand if the money did arrive.",
        TOO_OLD: "❌ That transaction arrived BEFORE this order was created, so it cannot be the payment for it. Check you've got the right transaction — this is exactly how an unpaid order gets released by mistake.",
      };
      await ctx.reply(msg[r.reason] ?? "❌ Could not verify.");
    }
    await sendPanel(ctx, false);
    return true;
  }

  if (awaiting === "admin_flashsale") {
    const productId = ctx.session.admProductId ?? "";
    ctx.session.admProductId = undefined;
    const [pctRaw, hoursRaw] = text.split(/\s+/);
    const pct = Number.parseFloat(pctRaw ?? "");
    const hours = Number.parseFloat(hoursRaw ?? "0");
    if (!Number.isFinite(pct) || pct <= 0) { await ctx.reply("❌ Bad format. Send like: 20 48"); return true; }
    const endsAt = Number.isFinite(hours) && hours > 0 ? new Date(Date.now() + hours * 3_600_000) : null;
    await setFlashSale(productId, pct, endsAt);
    const ann = await announceFlashSale(productId, { createdById: "bot-admin" });
    await ctx.reply(`🔥 Flash sale set: ${pct}% off${endsAt ? ` for ${hours} h` : " (until you end it)"}.${ann.announced ? ` 📣 Notified ${ann.targets ?? 0} users instantly.` : ""}`);
    await sendPanel(ctx, false);
    return true;
  }

  if (awaiting === "admin_order_search") {
    await orderSearchResults(ctx, text.trim().slice(0, 60));
    return true;
  }

  if (awaiting === "admin_addkeys") {
    const variantId = ctx.session.admVariantId ?? "";
    if (!variantId) { await ctx.reply("That product expired — open it again and tap 🔑 Add stock keys."); return true; }
    const keys = text.split("\n").map((k) => k.trim()).filter(Boolean);
    if (keys.length === 0) { ctx.session.awaiting = "admin_addkeys"; await ctx.reply("❌ Nothing detected — paste one item per line."); return true; }
    await importStockLines(ctx, variantId, keys, null);
    return true;
  }

  if (awaiting === "admin_p_name") {
    const name = text.slice(0, 200);
    if (!name) { await askStep(ctx, "Please send a product name."); ctx.session.awaiting = "admin_p_name"; return true; }
    const nameHtml = hasCustomEmoji(ctx) ? composeBroadcastHtml(ctx) : undefined;
    ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), name, nameHtml };
    ctx.session.awaiting = "admin_p_desc";
    await askStep(ctx, `<b>New product · Step 2/6</b>\nSend a <b>description</b> for “${escapeHtml(name)}” (or send <code>-</code> to skip):`);
    return true;
  }

  if (awaiting === "admin_p_desc") {
    const d = text === "-" ? { description: "", descriptionHtml: null } : descriptionFromMessage(ctx, text);
    ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), description: d.description, descriptionHtml: d.descriptionHtml ?? undefined };
    await wizardTypeStep(ctx); // step 3 is button-driven
    return true;
  }

  if (awaiting === "admin_newcat") {
    const cat = await createCategoryQuick(text.slice(0, 120));
    ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), categoryId: cat.id };
    ctx.session.awaiting = "admin_p_priceinr";
    await askStep(ctx, `✅ Category “${escapeHtml(cat.name)}” created.\n<b>Step 5/6</b>\nSend the <b>price in INR</b> (₹), e.g. <code>499</code>:`);
    return true;
  }

  if (awaiting === "admin_p_priceinr") {
    const minor = rupeesToMinor(text);
    if (minor === null || minor <= 0) { await askStep(ctx, "Please send a valid price, e.g. 499"); ctx.session.awaiting = "admin_p_priceinr"; return true; }
    ctx.session.admDraft = { ...(ctx.session.admDraft ?? {}), priceInrMinor: minor };
    ctx.session.awaiting = "admin_p_priceusd";
    await askStep(ctx, "<b>New product · Step 6/6</b>\nSend the <b>price in USD</b> ($), e.g. <code>5.99</code> — or send <code>-</code> to skip:");
    return true;
  }

  if (awaiting === "admin_p_priceusd") {
    const d = ctx.session.admDraft ?? {};
    const usdMinor = text === "-" ? undefined : (rupeesToMinor(text) ?? undefined);
    if (!d.name || !d.type || !d.priceInrMinor) {
      ctx.session.admDraft = undefined;
      await ctx.reply("⚠️ Something went wrong with the draft. Please start again from ➕ Add product.");
      await sendPanel(ctx, false);
      return true;
    }
    const { productId, existed } = await createProductFull({
      name: d.name,
      nameHtml: d.nameHtml,
      description: d.description,
      descriptionHtml: d.descriptionHtml,
      typeKey: d.type,
      categoryId: d.categoryId,
      priceInrMinor: d.priceInrMinor,
      priceUsdMinor: usdMinor,
    });
    ctx.session.admDraft = undefined;
    const kb = new InlineKeyboard()
      .text("🟢 Activate & announce", cb("adm", "actann", productId)).row()
      .text("🔑 Add stock keys", cb("adm", "keys", productId)).row()
      .text("✅ Done / view", cb("adm", "prod", productId));
    await ctx.reply(
      existed
        ? `♻️ <b>${escapeHtml(d.name)}</b> already exists — using the <b>same product</b> instead of creating a duplicate.\nAdd your stock to it below; it stays one single listing.`
        : `✅ <b>Product created</b> (as draft).\nAdd stock, then activate to put it live & announce it to users.`,
      { parse_mode: "HTML", reply_markup: kb },
    );
    return true;
  }

  if (awaiting === "admin_apikey_search") {
    ctx.session.apiKeySearch = text.trim() === "-" ? undefined : text.trim().slice(0, 40) || undefined;
    ctx.session.apiKeyPage = 1;
    await apiKeysView(ctx, 1);
    return true;
  }
  if (awaiting === "admin_api_name") {
    ctx.session.admApiName = text.slice(0, 120) || "API key";
    const kb = new InlineKeyboard()
      .text("📚 Catalog (read)", cb("adm", "apiscope", "cat")).row()
      .text("📚 Catalog + 📦 Orders", cb("adm", "apiscope", "catord")).row()
      .text("📚📦📊 Full read", cb("adm", "apiscope", "all")).row()
      .text("✖️ Cancel", cb("adm", "home"));
    await ctx.reply("Choose what this key can access:", { parse_mode: "HTML", reply_markup: kb });
    return true;
  }

  if (awaiting === "admin_p_editname") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    if (!text) { await ctx.reply("Please send a name."); return true; }
    await setProductName(pid, text, hasCustomEmoji(ctx) ? composeBroadcastHtml(ctx) : null);
    await ctx.reply("✅ Name updated." + (hasCustomEmoji(ctx) ? " (premium emoji kept 🎨)" : ""));
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_btntext") {
    const pid = ctx.session.admProductId ?? "";
    // Without the product the colour buttons below carry an empty id and do
    // nothing at all when tapped — a dead row rather than an error.
    if (!pid) { await ctx.reply("That product expired — open it again and tap 🎨 Button name & colour."); return true; }
    await setProductButton(pid, text.trim() === "-" ? "" : text.trim(), null);
    const kb = new InlineKeyboard()
      .text("🟢 Green", cb("adm", "pbtncol", `${pid}~success`)).text("🔵 Blue", cb("adm", "pbtncol", `${pid}~primary`)).text("🔴 Red", cb("adm", "pbtncol", `${pid}~danger`)).row()
      .text("⚪️ Default", cb("adm", "pbtncol", `${pid}~default`)).row();
    await ctx.reply(text.trim() === "-" ? "Label kept. Pick the button colour:" : "✅ Label saved. Pick the button colour:", { parse_mode: "HTML", reply_markup: kb });
    ctx.session.awaiting = null;
    return true;
  }
  if (awaiting === "admin_p_howto" || awaiting === "admin_p_terms") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    if (!pid) { await ctx.reply("That product expired — open it again and tap the button."); return true; }
    const section = awaiting === "admin_p_howto" ? "howto" : "terms";
    const t = text.trim();
    const name = section === "howto" ? "How to use" : "Terms & Conditions";
    if (t === "-") {
      await setProductSection(pid, section, null);
      await ctx.reply(`↩️ ${name}: this product now uses the shop default.`);
    } else if (/^off$/i.test(t)) {
      await setProductSection(pid, section, PRODUCT_SECTION_OFF);
      await ctx.reply(`🙈 ${name} hidden on this product.`);
    } else {
      const d = descriptionFromMessage(ctx, text);
      await setProductSection(pid, section, d.descriptionHtml ?? d.description);
      await ctx.reply(`✅ ${name} saved — customers see it on the product page.`);
    }
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_def_howto" || awaiting === "admin_def_terms") {
    const section = awaiting === "admin_def_howto" ? "howto" : "terms";
    const name = section === "howto" ? "How to use" : "Terms & Conditions";
    if (text.trim() === "-") {
      await setProductSectionDefault(section, "");
      await ctx.reply(`🧹 Default ${name} cleared.`);
    } else {
      const d = descriptionFromMessage(ctx, text);
      await setProductSectionDefault(section, d.descriptionHtml ?? d.description);
      await ctx.reply(`✅ Default ${name} saved — shown on every product without its own.`);
    }
    ctx.session.awaiting = null;
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_p_webimg") {
    let url = text.trim();
    if (/^www\./i.test(url)) url = `https://${url}`;
    if (!/^https?:\/\/\S+$/i.test(url)) {
      ctx.session.awaiting = "admin_p_webimg";
      await ctx.reply("Send a photo, an image file, or an https image link — or tap ✔️ Done.", { reply_markup: new InlineKeyboard().text("✔️ Done", cb("adm", "pwimg", ctx.session.admProductId ?? "")) });
      return true;
    }
    await addWebImageFromAdmin(ctx, { url });
    return true;
  }
  if (awaiting === "admin_mail_direct") {
    const raw = text.trim().replace(/[\r\n]+/g, " ");
    const addr = (raw.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? raw).trim();
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(addr) || /@(gmail|googlemail|yahoo|outlook|hotmail|live|icloud)\./i.test(addr)) {
      ctx.session.awaiting = awaiting;
      await ctx.reply("⚠️ Send an address on <b>your own domain</b>, e.g. <code>no-reply@yourshop.com</code> (Gmail/Outlook addresses can't be sent directly).", { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("✖️ Cancel", cb("adm", "wmail")) });
      return true;
    }
    const name = (raw.includes("<") ? raw.slice(0, raw.indexOf("<")) : "").replace(/["<>]/g, "").trim() || loadConfig().STORE_NAME.replace(/[<>"]/g, "");
    await saveMailSettings({ mode: "direct", from: `${name} <${addr.toLowerCase()}>` });
    await ctx.reply("💾 Saved — this server will sign and send mail itself. Now add the DNS records below, then 📨 Test.");
    await handleAdminCallback(ctx, "wmdirdns", []);
    return true;
  }
  if (awaiting === "admin_mail_gmail" || awaiting === "admin_mail_smtp" || awaiting === "admin_mail_resend" || awaiting === "admin_google_keys") {
    // Secrets: off the chat at once.
    await ctx.deleteMessage().catch(() => undefined);
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const store = loadConfig().STORE_NAME.replace(/[<>"]/g, "");
    const emailRe = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
    const again = async (msg: string) => { ctx.session.awaiting = awaiting; await ctx.reply(`⚠️ ${msg}`, { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("✖️ Cancel", cb("adm", "wmail")) }); };
    if (awaiting === "admin_mail_gmail") {
      const [addr, ...rest] = lines;
      const pass = rest.join("").replace(/\s+/g, "");
      if (!addr || !emailRe.test(addr) || pass.length < 12) { await again("Send your Gmail on line 1 and the 16-letter App Password on line 2."); return true; }
      await saveMailSettings({ mode: "smtp", host: "smtp.gmail.com", port: 465, user: addr, pass, from: `${store} <${addr}>` });
      await ctx.reply("💾 Saved. Sending a test email to that Gmail…");
      await testMail(ctx, addr);
      return true;
    }
    if (awaiting === "admin_mail_smtp") {
      const [host, portS, user, pass, fromAddr] = lines;
      const port = Number(portS);
      if (!host || !/^[a-z0-9.-]+$/i.test(host) || !Number.isInteger(port) || port <= 0 || !user || !pass || !fromAddr || !emailRe.test(fromAddr)) { await again("Five lines please: host, port, login, password, from-address."); return true; }
      await saveMailSettings({ mode: "smtp", host, port, user, pass, from: `${store} <${fromAddr}>` });
      await ctx.reply("💾 Saved. Sending a test email to the from-address…");
      await testMail(ctx, fromAddr);
      return true;
    }
    if (awaiting === "admin_mail_resend") {
      const [key, fromAddr] = lines;
      if (!key || !/^re_[A-Za-z0-9_]+$/.test(key) || !fromAddr || !emailRe.test(fromAddr)) { await again("Two lines please: the API key (starts with re_) and the from-address."); return true; }
      await saveMailSettings({ mode: "resend", resendKey: key, from: `${store} <${fromAddr}>` });
      await ctx.reply("💾 Saved. Sending a test email to the from-address…");
      await testMail(ctx, fromAddr);
      return true;
    }
    const [id, secret] = lines;
    if (!id || !/\.apps\.googleusercontent\.com$/.test(id) || !secret || secret.length < 10) { await again("Two lines please: the Client ID (…apps.googleusercontent.com) and the Client secret."); return true; }
    await saveGoogleCreds({ id, secret });
    await ctx.reply("✅ Google login keys saved — the website shows <b>Continue with Google</b> within a minute.", { parse_mode: "HTML" });
    await webMailView(ctx);
    return true;
  }
  if (awaiting === "admin_mail_test") {
    const to = text.trim();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) { ctx.session.awaiting = "admin_mail_test"; await ctx.reply("Send an email address."); return true; }
    await ctx.reply("📨 Sending…");
    await testMail(ctx, to);
    return true;
  }
  if (awaiting === "admin_feed_emoji") {
    const slot = ctx.session.feedSlot as FeedEmojiSlot | undefined;
    ctx.session.feedSlot = undefined;
    if (!slot || !(slot in FEED_EMOJI_SLOTS)) { await feedEmojiView(ctx); return true; }
    const c = await getChannelsConfig();
    const next = { ...c.feedEmoji };
    if (text.trim() === "-") {
      delete next[slot];
    } else {
      const raw = ctx.message?.text ?? text;
      const ent = ((ctx.message?.entities ?? []) as Array<{ type: string; offset: number; length: number; custom_emoji_id?: string }>).find((e) => e.type === "custom_emoji" && e.custom_emoji_id);
      const val = ent
        ? cleanFeedEmoji(`<tg-emoji emoji-id="${ent.custom_emoji_id}">${raw.slice(ent.offset, ent.offset + ent.length)}</tg-emoji>`)
        : cleanFeedEmoji(raw.trim().match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/u)?.[0] ?? "");
      if (!val) {
        ctx.session.feedSlot = slot;
        ctx.session.awaiting = "admin_feed_emoji";
        await ctx.reply("Send just one emoji (a premium one works too), or - for the default.");
        return true;
      }
      next[slot] = val;
    }
    await setChannelsConfig({ feedEmoji: next });
    await ctx.reply("✅ Saved.");
    await feedEmojiView(ctx);
    return true;
  }
  if (awaiting === "admin_ui_label") {
    const lines = (ctx.message?.text ?? text).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let done = 0, undone = 0;
    const bad: string[] = [];
    for (const l of lines) {
      const m = l.match(/^(.+?)\s*(?:=>|→|->)\s*(.+)$/);
      if (!m?.[1] || !m[2]) { bad.push(l); continue; }
      const to = m[2].trim();
      await setUiLabel(m[1], to === "-" ? null : to);
      if (to === "-") undone++; else done++;
    }
    await ctx.reply([
      done ? `✅ ${done} button(s) renamed.` : "",
      undone ? `↩️ ${undone} back to the original name.` : "",
      bad.length ? `⚠️ Not understood (use <code>Old =&gt; New</code>): ${bad.slice(0, 3).map((b) => escapeHtml(b.slice(0, 40))).join(", ")}` : "",
    ].filter(Boolean).join("\n") || "Nothing changed.", { parse_mode: "HTML" });
    await uiLabelsView(ctx);
    return true;
  }
  if (awaiting === "admin_p_icon") {
    const pid = ctx.session.admProductId ?? "";
    if (!pid) { await ctx.reply("That product expired — open it again."); return true; }
    if (text.trim() === "-") {
      ctx.session.admProductId = undefined;
      await setProductPremiumIcon(pid, null);
      await ctx.reply("🧹 Premium emoji removed from this product.");
      await productView(ctx, pid);
      return true;
    }
    const raw = ctx.message?.text ?? "";
    const ent = (ctx.message?.entities ?? []).find((e) => e.type === "custom_emoji") as { offset: number; length: number; custom_emoji_id?: string } | undefined;
    if (!ent?.custom_emoji_id) {
      ctx.session.awaiting = "admin_p_icon";
      await ctx.reply("That isn't a premium emoji. Pick one from the <b>Telegram Premium</b> emoji keyboard (the animated ones), or send - to remove.", { parse_mode: "HTML" });
      return true;
    }
    ctx.session.admProductId = undefined;
    await setProductPremiumIcon(pid, { id: ent.custom_emoji_id, glyph: raw.slice(ent.offset, ent.offset + ent.length) });
    await ctx.reply(`✅ Premium emoji set: <tg-emoji emoji-id="${ent.custom_emoji_id}">${escapeHtml(raw.slice(ent.offset, ent.offset + ent.length) || "⭐")}</tg-emoji> — every notification about this product uses it now.`, { parse_mode: "HTML" }).catch(() => ctx.reply("✅ Premium emoji set — every notification about this product uses it now."));
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_site" || awaiting === "admin_p_site") {
    const pid = ctx.session.admProductId ?? "";
    const clear = text.trim() === "-";
    const url = clear ? null : normalizeWebsiteUrl(text);
    if (!clear && !url) { ctx.session.awaiting = awaiting; await ctx.reply("That isn't a valid link — send something like https://yourshop.com/product, or - to clear."); return true; }
    if (awaiting === "admin_site") {
      await setShopWebsite(url);
      await ctx.reply(url ? `✅ Website saved: ${url}\nIt appears in the menu, the quick bar and on products without their own link.` : "🧹 Website removed.");
      await sendPanel(ctx, false);
    } else {
      ctx.session.admProductId = undefined;
      if (!pid) { await ctx.reply("That product expired — open it again."); return true; }
      await setProductWebsite(pid, url);
      await ctx.reply(url ? "✅ Website buy link saved for this product." : "↩️ This product now uses the shop's website link.");
      await productView(ctx, pid);
    }
    return true;
  }
  if (awaiting === "admin_chan_add") {
    const kind = ctx.session.chanKind ?? "mustJoin";
    const r = await resolveLinkedChat(ctx, text, kind);
    if (!r.ok) { ctx.session.awaiting = "admin_chan_add"; await ctx.reply(`❌ ${r.reason}\n\nTry again, or tap 🏠 to cancel.`, { parse_mode: "HTML" }); return true; }
    await addLinkedChat(kind, r.chat);
    ctx.session.chanKind = undefined;
    flash(ctx, `✅ <b>${escapeHtml(r.chat.title)}</b> added${kind === "mustJoin" ? " — customers must join it to use the bot." : " — every paid order is posted there."}${r.warn ? `\n⚠️ ${r.warn}` : ""}`);
    await channelsView(ctx);
    return true;
  }
  if (awaiting === "admin_sup_search") {
    const supId = ctx.session.supTarget ?? "";
    if (!supId) { await ctx.reply("Open the supplier's 📂 Products again."); return true; }
    ctx.session.supSearch = text.trim().slice(0, 40) || undefined;
    ctx.session.supPage = 1;
    await supplierProductsView(ctx, supId);
    return true;
  }
  if (awaiting === "admin_p_guide") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    await setProductActivationGuide(pid, text.trim() === "-" ? "" : text);
    await ctx.reply(text.trim() === "-" ? "🧹 Delivery instructions cleared." : "✅ Delivery instructions updated for this product.");
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_editdesc") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    const d = descriptionFromMessage(ctx, text);
    await setProductDescription(pid, d.description, d.descriptionHtml);
    await ctx.reply("✅ Description updated." + (d.descriptionHtml ? " (formatting & premium emoji kept 🎨)" : ""));
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_image") {
    const productId = ctx.session.admProductId ?? "";
    if (!productId) { await ctx.reply("No product selected. Open the product and tap 🖼 Set image again."); return true; }
    let url = text.trim();
    if (/^www\./i.test(url)) url = `https://${url}`;
    // Stay in this step on a bad answer — the "or send a photo" that followed
    // used to be ignored because the step had already ended.
    const again = () => { ctx.session.awaiting = "admin_p_image"; ctx.session.admProductId = productId; };
    if (!/^https?:\/\/\S+$/i.test(url)) { again(); await ctx.reply("Please paste a valid https image link, or send a photo."); return true; }
    // Copy it to our own storage: a Drive/imgur PAGE link, or a file Telegram
    // can't fetch, used to be saved as-is and showed as a broken image.
    const hosted = await hostImageFromUrl(url, `product-${productId.slice(-6)}`).catch(() => null);
    if (!hosted && !/\.(jpe?g|png|webp|gif)(\?|$)/i.test(url)) {
      again();
      await ctx.reply("⚠️ That link doesn't open an image (it may be a web page). Paste a direct image link (ending in .jpg/.png), or just send the photo.");
      return true;
    }
    ctx.session.admProductId = undefined;
    await setProductImage(productId, hosted ?? url);
    await ctx.reply(hosted ? "🖼 Image updated — shows in the bot and the Mini App. ✅" : "🖼 Image updated.");
    await sendPanel(ctx, false);
    return true;
  }

  if (awaiting === "admin_sup_name") {
    ctx.session.supDraft = { ...(ctx.session.supDraft ?? {}), name: text.trim().slice(0, 80) };
    ctx.session.awaiting = "admin_sup_url";
    await askStep(ctx, "Step 2/4 — send the supplier <b>API base URL</b> (e.g. <code>https://api.supplier.com/v1</code>):");
    return true;
  }
  if (awaiting === "admin_sup_url") {
    ctx.session.supDraft = { ...(ctx.session.supDraft ?? {}), url: text.trim() };
    ctx.session.awaiting = "admin_sup_key";
    await askStep(ctx, "Step 3/4 — send the supplier <b>API key</b> (deleted after saving):");
    return true;
  }
  if (awaiting === "admin_sup_key") {
    await ctx.deleteMessage().catch(() => undefined);
    ctx.session.supDraft = { ...(ctx.session.supDraft ?? {}), key: text.trim() };
    ctx.session.awaiting = "admin_sup_markup";
    await askStep(ctx, "Step 4/4 — send your <b>markup %</b> (e.g. <code>20</code> for +20%):");
    return true;
  }
  if (awaiting === "admin_sup_markup") {
    const d = ctx.session.supDraft ?? {}; ctx.session.supDraft = undefined;
    const pct = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!d.name || !d.url || !d.key) { await ctx.reply("Draft incomplete — start again from 🏭 Suppliers."); await sendPanel(ctx, false); return true; }
    const { id } = await addSupplier(d.name, d.url, d.key, Number.isFinite(pct) ? pct : 20);
    await ctx.reply("✅ Supplier saved.");
    await suppliersView(ctx);
    inBackground(ctx, "<b>Testing the new supplier…</b>", async () => {
      // A pasted Swagger/docs URL is not an API base — fix it before testing.
      const norm = await normalizeSupplierBase(id).catch(() => ({ changed: false, detail: "" }));
      const t = await testSupplier(id);
      const head = norm.changed && norm.detail ? `${norm.detail}\n\n` : "";
      return t.ok
        ? { text: `${head}✅ ${escapeHtml(t.detail)}\nTap 🔄 Sync to import their catalog.`, kb: new InlineKeyboard().add(sbtn("🔄 Sync now", cb("adm", "supsync", id), "success")).row().text("◀️ Suppliers", cb("adm", "sups")) }
        : { text: `${head}⚠️ Saved, but the test failed:\n${escapeHtml(t.detail)}`, kb: supFixKb(id) };
    });
    return true;
  }
  if (awaiting === "admin_renew_days" || awaiting === "admin_renew_pct" || awaiting === "admin_combo_pct" || awaiting === "admin_combo_min" || awaiting === "admin_risk_cap" || awaiting === "admin_risk_hours" || awaiting === "admin_risk_orders") {
    const n = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(n) || n < 0) { ctx.session.awaiting = awaiting; await ctx.reply("Send a number."); return true; }
    if (awaiting === "admin_renew_days") { await setRenewalConfig({ daysBefore: Math.round(n) }); await renewalView(ctx); }
    else if (awaiting === "admin_renew_pct") { await setRenewalConfig({ pct: Math.round(n) }); await renewalView(ctx); }
    else if (awaiting === "admin_combo_pct") { await setComboConfig({ pct: Math.round(n) }); await comboView(ctx); }
    else if (awaiting === "admin_combo_min") { await setComboConfig({ minProducts: Math.round(n) }); await comboView(ctx); }
    else if (awaiting === "admin_risk_cap") { await setRiskConfig({ newUserMaxUsd: Math.round(n * 100) / 100 }); await riskView(ctx); }
    else if (awaiting === "admin_risk_orders") { await setRiskConfig({ maxOrdersPerDay: Math.round(n) }); await riskView(ctx); }
    else { await setRiskConfig({ newUserHours: Math.round(n) }); await riskView(ctx); }
    return true;
  }
  if (awaiting === "admin_always_set") {
    try {
      const r = await setAlwaysAdmin(text);
      await ctx.reply(r ? `✅ <b>${r.handle ? `@${escapeHtml(r.handle)}` : r.telegramId}</b> is now the permanent admin.` : "Cleared.", { parse_mode: "HTML" });
    } catch (e) {
      ctx.session.awaiting = "admin_always_set";
      await ctx.reply(`❌ ${escapeHtml(e instanceof Error ? e.message : String(e))}`);
      return true;
    }
    await alwaysAdminView(ctx);
    return true;
  }
  if (awaiting === "admin_agent_add") {
    const idNum = text.replace(/\D/g, "");
    if (!idNum) { ctx.session.awaiting = "admin_agent_add"; await ctx.reply("Send the numeric Telegram id."); return true; }
    await setAgents([...(await listAgents()), idNum]);
    await ctx.reply(`✅ Agent <code>${idNum}</code> added — they can now send /admin and log in with the passcode.`, { parse_mode: "HTML" });
    await agentsView(ctx);
    return true;
  }
  if (awaiting === "admin_faq_q") {
    if (text.length < 3) { ctx.session.awaiting = "admin_faq_q"; await ctx.reply("Send the question text."); return true; }
    ctx.session.faqQTmp = text;
    ctx.session.awaiting = "admin_faq_a";
    await askStep(ctx, "💬 Now send the <b>answer</b> (premium emoji OK):");
    return true;
  }
  if (awaiting === "admin_faq_a") {
    const q = ctx.session.faqQTmp ?? "";
    ctx.session.faqQTmp = undefined;
    if (!q) { await ctx.reply("Lost the question — tap ➕ Add question again."); return true; }
    await addFaq(q, composeBroadcastHtml(ctx));
    await ctx.reply("✅ Saved. It now appears under ❓ Help.");
    await faqAdminView(ctx);
    return true;
  }
  if (awaiting === "admin_tm_seed") {
    await ctx.deleteMessage().catch(() => undefined);
    try {
      const r = await importTerminalSeed(text);
      await ctx.reply(`🔐 Imported a ${r.words}-word phrase (id <code>${r.fingerprint}</code>), stored encrypted. Now turn networks on and set payout addresses.`, { parse_mode: "HTML" });
    } catch (e) {
      await ctx.reply(`❌ ${escapeHtml(e instanceof Error ? e.message : String(e))}`, { parse_mode: "HTML" });
    }
    await terminalView(ctx);
    return true;
  }
  if (awaiting === "admin_tm_payout") {
    const chain = ctx.session.tmChain ?? "";
    ctx.session.tmChain = undefined;
    try {
      await setTerminalPayout(chain, text);
      await ctx.reply("🏦 Payout address saved. Swept funds for this network now go there.");
    } catch (e) {
      await ctx.reply(`❌ ${escapeHtml(isCoreError(e) ? e.message : e instanceof Error ? e.message : String(e))}`, { parse_mode: "HTML" });
    }
    await terminalView(ctx);
    return true;
  }
  if (awaiting === "admin_binance_link") {
    const link = cleanBinancePayLink(text);
    if (!link) { ctx.session.awaiting = "admin_binance_link"; await ctx.reply("That isn't a Binance link. Copy it from Binance → Pay → Receive → Share — it starts with <code>https://</code> and is on binance.com.", { parse_mode: "HTML" }); return true; }
    await setPaymentRails({ binancePayLink: link });
    await ctx.reply("✅ Binance pay link saved — the website and the bot now show a ⚡ Pay in Binance app button + QR.");
    await railsView(ctx);
    return true;
  }
  if (awaiting === "admin_upi_max") {
    const rupees = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(rupees) || rupees < 0) { ctx.session.awaiting = "admin_upi_max"; await ctx.reply("Send a number in ₹, e.g. <code>1999</code>, or <code>0</code> for no limit.", { parse_mode: "HTML" }); return true; }
    const next = await setPaymentRails({ upiMaxMinor: rupees > 0 ? Math.round(rupees * 100) : null });
    await ctx.reply(next.upiMaxMinor ? `✅ UPI now allowed for orders up to ₹${(next.upiMaxMinor / 100).toFixed(0)}.` : "♾ UPI limit removed.");
    await railsView(ctx);
    return true;
  }
  if (awaiting === "admin_np_key") {
    await ctx.deleteMessage().catch(() => undefined);
    ctx.session.npKeyTmp = text.trim();
    ctx.session.awaiting = "admin_np_ipn";
    await askStep(ctx, "🔑 <b>NOWPayments · step 2/2</b>\nNow send the <b>IPN secret key</b> (Store settings → Instant payment notifications → generate). It signs the payment callbacks.");
    return true;
  }
  if (awaiting === "admin_np_ipn") {
    await ctx.deleteMessage().catch(() => undefined);
    const key = ctx.session.npKeyTmp ?? ""; ctx.session.npKeyTmp = undefined;
    const ipn = text.trim();
    if (!key || !ipn) { await ctx.reply("Missing key or IPN secret — tap 🔑 Set API key to retry."); return true; }
    await setNowPaymentsCreds(key, ipn);
    await ctx.reply("🔐 Saved (encrypted). Testing the connection…");
    const r = await testNowPayments();
    await ctx.reply(r.ok ? `✅ ${escapeHtml(r.detail)}` : `❌ ${escapeHtml(r.detail)}`, { parse_mode: "HTML" });
    await cryptoView(ctx);
    return true;
  }
  if (awaiting === "admin_binance_key") {
    await ctx.deleteMessage().catch(() => undefined);
    ctx.session.binanceKeyTmp = text.trim();
    ctx.session.awaiting = "admin_binance_secret";
    await askStep(ctx, "🔗 Now send your Binance <b>API Secret</b>:");
    return true;
  }
  if (awaiting === "admin_binance_secret") {
    await ctx.deleteMessage().catch(() => undefined);
    const key = ctx.session.binanceKeyTmp ?? ""; ctx.session.binanceKeyTmp = undefined;
    const secret = text.trim();
    if (!key || !secret) { await ctx.reply("Missing key or secret — tap 🔗 Set Binance API to retry."); return true; }
    await setBinanceCreds(key, secret);
    await ctx.reply("🔐 Saved (encrypted). Testing the connection…");
    const r = await testBinanceApi();
    await ctx.reply(r.ok ? `✅ ${r.detail}` : `❌ ${r.detail}`);
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_delivery_note") {
    if (text.trim() === "-") { await setDeliveryInstructions(""); await ctx.reply("🧹 Delivery instructions cleared."); await sendPanel(ctx, false); return true; }
    await setDeliveryInstructions(composeBroadcastHtml(ctx));
    await ctx.reply("✅ Delivery instructions saved — customers will see them after every order.");
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_web_email") {
    const email = text.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { await askStep(ctx, "Please send a valid email, e.g. you@gmail.com"); ctx.session.awaiting = "admin_web_email"; return true; }
    ctx.session.webAdminEmail = email;
    ctx.session.awaiting = "admin_web_pass";
    await askStep(ctx, "🔐 Now send the <b>new password</b> (at least 12 characters). Your message will be deleted after.");
    return true;
  }
  if (awaiting === "admin_web_pass") {
    await ctx.deleteMessage().catch(() => undefined);
    const email = ctx.session.webAdminEmail ?? ""; ctx.session.webAdminEmail = undefined;
    const pass = text.trim();
    const r = await setWebAdminPassword(email, pass);
    if (r.ok) await ctx.reply(`✅ Web admin login updated.\nEmail: <code>${escapeHtml(email)}</code>\nUse it to sign in to the web panel.`, { parse_mode: "HTML" });
    else await ctx.reply(r.reason === "WEAK" ? "⚠️ Password too short — use at least 12 characters. Tap 🔐 Web login password again." : r.reason === "BAD_EMAIL" ? "⚠️ That email looks invalid." : "❌ Couldn't set it (role missing). Run a deploy first.");
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_newpass") {
    await ctx.deleteMessage().catch(() => undefined);
    const pass = text.trim();
    if (pass.length < 6) { await ctx.reply("⚠️ Too short — use at least 6 characters. Tap 🔑 Change passcode to try again."); return true; }
    await setAdminPasscode(pass);
    await ctx.reply("✅ Admin passcode changed. It takes effect immediately for new logins.\nTip: use 🚪 Logout all to force re-login on other devices.");
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_btn_label") {
    const key = (ctx.session.btnKey ?? "") as ButtonLabelKey; ctx.session.btnKey = undefined;
    if (!BUTTON_LABEL_KEYS.includes(key)) { await ctx.reply("Unknown button."); return true; }
    if (text.trim().toLowerCase() === "reset") {
      await setButton(key, "", null);
      await ctx.reply("✅ Button reset to default.");
      await renameButtonsView(ctx);
      return true;
    }
    const ents = ((ctx.message?.entities ?? []) as Array<{ type: string; offset: number; length: number; custom_emoji_id?: string }>).filter((e) => e.type === "custom_emoji");
    const icon = ents[0]?.custom_emoji_id ?? null;
    // Strip premium-emoji characters from the label (the icon shows them instead).
    let label = text;
    for (const e of [...ents].sort((a, b) => b.offset - a.offset)) label = label.slice(0, e.offset) + label.slice(e.offset + e.length);
    label = label.trim();
    if (!label) label = BTN_LABEL_DEFAULTS[key] ?? key;
    await setButton(key, label, icon);
    await ctx.reply(`✅ Button set to <b>${escapeHtml(label)}</b>${icon ? " with your premium emoji icon 🎨" : ""}.`, { parse_mode: "HTML" });
    await renameButtonsView(ctx);
    return true;
  }
  if (awaiting === "admin_manual_key") {
    const itemId = ctx.session.admManualItemId ?? ""; ctx.session.admManualItemId = undefined;
    const r = await manualFulfillItem(itemId, text);
    if (!r.ok) {
      const msg = r.reason === "ALREADY_DELIVERED" ? "That item was already delivered." : r.reason === "EMPTY" ? "Please send the key/details (it was empty)." : "Could not deliver — item not found.";
      await ctx.reply(`❌ ${msg}`);
      return true;
    }
    await ctx.reply(`${r.viaApi ? "✅ Delivered — it's an 🔌 API order, so it goes to the reseller's API (their webhook / order status) for their customer." : "✅ Delivered to the customer with a thank-you + instructions."}${r.completed ? `\n🎉 Order <b>${escapeHtml(r.orderNumber ?? "")}</b> is now complete.` : `\n${r.remaining} item(s) still pending on order <b>${escapeHtml(r.orderNumber ?? "")}</b>.`}`, { parse_mode: "HTML" });
    return true;
  }
  if (awaiting === "admin_pubprice_usd") {
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    ctx.session.pubUsdMinor = Number.isFinite(val) && val > 0 ? Math.round(val * 100) : 0;
    ctx.session.awaiting = "admin_pubprice_inr";
    await askStep(ctx, "💵 New <b>INR</b> price, e.g. <code>499</code>. Send <code>0</code> to skip INR.");
    return true;
  }
  if (awaiting === "admin_pubprice_inr") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    const inrMinor = Number.isFinite(val) && val > 0 ? Math.round(val * 100) : 0;
    const usdMinor = ctx.session.pubUsdMinor ?? 0; ctx.session.pubUsdMinor = undefined;
    if (usdMinor <= 0 && inrMinor <= 0) { await ctx.reply("No price set (both were 0)."); await productView(ctx, pid); return true; }
    const chg = await setProductPublicPrice(pid, { usdMinor, inrMinor });
    const rate = await getInrPerUsdt();
    const shownUsd = usdMinor > 0 ? usdMinor : Math.max(1, Math.round(inrMinor / rate));
    const shownInr = inrMinor > 0 ? inrMinor : Math.max(1, Math.round(usdMinor * rate));
    const parts = [`$${(shownUsd / 100).toFixed(2)}`, `₹${(shownInr / 100).toFixed(2)}`].join(" · ") + ((usdMinor > 0) !== (inrMinor > 0) ? ` <i>(the skipped one was auto-converted at ${rate} INR = $1)</i>` : "");
    await ctx.reply(`✅ Public price updated: <b>${parts}</b> (all variants).`, { parse_mode: "HTML" });
    // Offer the customer-facing alert only when the price actually moved.
    if (chg.oldMinor !== null && chg.newMinor !== null && chg.oldMinor !== chg.newMinor) {
      const dropped = chg.newMinor < chg.oldMinor;
      const sym = chg.currency === "INR" ? "₹" : "$";
      ctx.session.priceAlert = { productId: pid, oldMinor: chg.oldMinor, newMinor: chg.newMinor, currency: chg.currency };
      await ctx.reply(
        [
          dropped ? "📉 <b>Price went DOWN</b>" : "📈 <b>Price went UP</b>",
          `${sym}${(chg.oldMinor / 100).toFixed(2)} → <b>${sym}${(chg.newMinor / 100).toFixed(2)}</b>`,
          "",
          dropped
            ? "Tell everyone? They'll get a <b>PRICE CRASHED — hurry, grab now</b> alert with a buy button."
            : "Tell everyone? They'll get a <b>due to low supply, price increased</b> notice with a buy button.",
        ].join("\n"),
        {
          parse_mode: "HTML",
          reply_markup: new InlineKeyboard()
            .add(sbtn(dropped ? "📣 Announce the price crash" : "📣 Announce the increase", cb("adm", "pricealert"), dropped ? "success" : "primary")).row()
            .text("🤫 Skip", cb("adm", "prod", pid)),
        },
      );
      return true;
    }
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_dm_reply") {
    const target = ctx.session.dmTarget ?? ""; ctx.session.dmTarget = undefined;
    if (!target) { await ctx.reply("No customer selected."); return true; }
    const ok = await dmUser(target, text.trim().slice(0, 3000));
    await ctx.reply(ok ? "✅ Reply sent to the customer." : "❌ Couldn't reach that customer.");
    return true;
  }
  if (awaiting === "admin_emoji_pack") {
    const linked = [...text.matchAll(/addemoji\/([A-Za-z0-9_]{3,64})/g)].map((m) => m[1]!);
    const packNames = linked.length > 0 ? linked : (/^[A-Za-z0-9_]{3,64}$/.test(text.trim()) ? [text.trim()] : []);
    if (packNames.length === 0) { ctx.session.awaiting = "admin_emoji_pack"; await askStep(ctx, "Send a link like <code>https://t.me/addemoji/PackName</code>."); return true; }
    const existing = await premiumGlyphMap().catch(() => ({ map: new Map<string, string>() }));
    const have = new Set(existing.map.keys());
    let added = 0;
    const report: string[] = [];
    const batch: Array<{ name: string; id: string; glyph: string }> = [];
    for (const name of packNames.slice(0, 10)) {
      try {
        const set = await ctx.api.getStickerSet(name);
        if (set.sticker_type !== "custom_emoji") { report.push(`⚠️ ${escapeHtml(name)}: not a premium emoji pack`); continue; }
        let n = 0;
        for (const st of set.stickers) {
          const id = (st as { custom_emoji_id?: string }).custom_emoji_id;
          const glyph = st.emoji ?? "";
          const key = glyph.replace(/\uFE0F/g, "");
          if (!id || !key || have.has(key)) continue; // first pack wins; your own picks are never overwritten
          have.add(key);
          batch.push({ name: `pack_${[...key].map((ch) => ch.codePointAt(0)!.toString(16)).join("_")}`.slice(0, 24), id, glyph });
          n++;
        }
        added += n;
        report.push(`✅ ${escapeHtml(set.title)}: ${n} new emoji`);
      } catch {
        report.push(`❌ ${escapeHtml(name)}: pack not found`);
      }
    }
    // One write for the whole import, not a read-modify-write per emoji.
    if (batch.length > 0) await setCustomEmojiEntries(batch);
    invalidatePremiumGlyphMap();
    setDynamicEmojis(await getCustomEmojiRegistry());
    flash(ctx, `📦 Imported <b>${added}</b> premium emoji.\n${report.join("\n")}`);
    await emojiRegistryView(ctx);
    return true;
  }
  if (awaiting === "admin_emoji_bulk") {
    const ents = ((ctx.message?.entities ?? []) as Array<{ type: string; offset: number; length: number; custom_emoji_id?: string }>).filter((e) => e.type === "custom_emoji" && e.custom_emoji_id);
    if (ents.length === 0) { ctx.session.awaiting = "admin_emoji_bulk"; await askStep(ctx, "No premium emoji found in that message. Send premium emoji (needs Telegram Premium)."); return true; }
    const msgText = ctx.message?.text ?? text;
    let added = 0;
    const seen = new Set<string>();
    const bulk: Array<{ name: string; id: string; glyph: string }> = [];
    for (const e of ents.slice(0, 100)) {
      const glyph = msgText.slice(e.offset, e.offset + e.length);
      const key = glyph.replace(/\uFE0F/g, "");
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const name = `auto_${[...key].map((ch) => ch.codePointAt(0)!.toString(16)).join("_")}`.slice(0, 24);
      bulk.push({ name, id: e.custom_emoji_id!, glyph });
      added++;
    }
    if (bulk.length > 0) await setCustomEmojiEntries(bulk);
    invalidatePremiumGlyphMap();
    setDynamicEmojis(await getCustomEmojiRegistry());
    flash(ctx, `✅ Added <b>${added}</b> premium emoji — they now replace the plain ones across the bot.`);
    await emojiRegistryView(ctx);
    return true;
  }
  if (awaiting === "admin_emoji_fix") {
    const idx = ctx.session.emojiFixIdx ?? -1;
    const g = BOT_UI_GLYPHS[idx];
    if (g === undefined) { await ctx.reply("That icon expired — open 🎯 Fix icons again."); return true; }
    const ents = ((ctx.message?.entities ?? []) as Array<{ type: string; custom_emoji_id?: string }>).filter((e) => e.type === "custom_emoji" && e.custom_emoji_id);
    const pick = ents[0]?.custom_emoji_id;
    if (!pick) {
      ctx.session.awaiting = "admin_emoji_fix";
      await ctx.reply("That isn't a premium emoji. Send one <b>premium (animated) emoji</b> from your emoji keyboard — it needs Telegram Premium on your account.", { parse_mode: "HTML" });
      return true;
    }
    ctx.session.emojiFixIdx = undefined;
    await setUiEmoji(uiEmojiName(g), g, pick);
    invalidatePremiumGlyphMap();
    setDynamicEmojis(await getCustomEmojiRegistry());
    flash(ctx, `✅ ${g} <b>${escapeHtml(UI_GLYPH_LABELS[g] ?? "")}</b> now uses <tg-emoji emoji-id="${pick}">${g}</tg-emoji> everywhere.`);
    await emojiFixView(ctx, Math.floor(idx / FIX_PAGE));
    return true;
  }
  if (awaiting === "admin_emoji_capture") {
    const ents = ((ctx.message?.entities ?? []) as Array<{ type: string; offset: number; length: number; custom_emoji_id?: string }>).filter((e) => e.type === "custom_emoji");
    const first = ents[0];
    if (!first?.custom_emoji_id) { await askStep(ctx, "That wasn't a premium emoji. Send a single premium emoji (needs Telegram Premium)."); ctx.session.awaiting = "admin_emoji_capture"; return true; }
    ctx.session.pendEmojiId = first.custom_emoji_id;
    ctx.session.pendEmojiGlyph = text.slice(first.offset, first.offset + first.length) || "✨";
    ctx.session.awaiting = "admin_emoji_name";
    await askStep(ctx, `✅ Captured! Now send a short <b>name</b> for it (e.g. <code>fire</code>, <code>vip</code>). Use a built-in name to theme that spot: <i>${escapeHtml(EMOJI_NAME_HINTS)}</i>`);
    return true;
  }
  if (awaiting === "admin_emoji_name") {
    const name = text.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
    const eid = ctx.session.pendEmojiId; const glyph = ctx.session.pendEmojiGlyph ?? "✨";
    ctx.session.pendEmojiId = ctx.session.pendEmojiGlyph = undefined;
    if (!name || !eid) { await ctx.reply("Please send a valid name (letters/numbers)."); return true; }
    await setCustomEmojiEntry(name, eid, glyph);
    invalidatePremiumGlyphMap();
    setDynamicEmojis(await getCustomEmojiRegistry());
    await ctx.reply(`✅ Saved <b>${escapeHtml(name)}</b> → <tg-emoji emoji-id="${eid}">${glyph}</tg-emoji>. It now shows across the bot.`, { parse_mode: "HTML" }).catch(() => ctx.reply(`✅ Saved ${name}.`));
    await emojiRegistryView(ctx);
    return true;
  }
  if (awaiting === "admin_bnpl") {
    const parts = text.trim().split(/\s+/);
    const identifier = parts[0] ?? "";
    const amt = Number.parseFloat(parts[1] ?? "");
    if (!identifier || !Number.isFinite(amt) || amt < 0) { await askStep(ctx, "Format: <@user or id> <amount>. Example: @john 50"); ctx.session.awaiting = "admin_bnpl"; return true; }
    const u = await resolveUserByTelegramId(identifier);
    if (!u) { await ctx.reply("❌ User not found (they must have used the bot)."); return true; }
    await setBnplLimit(u.id, Math.round(amt * 100));
    const st = await getBnplStatus(u.id);
    await ctx.reply(`✅ BNPL limit for ${escapeHtml(u.label)} set to <b>${(st.limitMinor / 100).toFixed(2)} ${st.currency}</b> (owed: ${(st.outstandingMinor / 100).toFixed(2)}).`, { parse_mode: "HTML" });
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_refmile_add") {
    const pairs = text.split(/\n|,|;/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const m = /^(\d+)\s*[^\d.]*\s*\$?\s*([0-9]+(?:\.[0-9]+)?)/.exec(l.replace(/[→\->=:]+/g, " "));
      return m ? { count: Number(m[1]), rewardUsd: Number(m[2]) } : null;
    });
    const good = pairs.filter((p): p is { count: number; rewardUsd: number } => p !== null && p.count > 0 && p.rewardUsd > 0);
    if (good.length === 0) { ctx.session.awaiting = "admin_refmile_add"; await ctx.reply("Send e.g. <code>10 0.5</code> — friends first, then the USD cashback.", { parse_mode: "HTML" }); return true; }
    for (const g of good) await addMilestoneTier(g.count, g.rewardUsd);
    flash(ctx, `✅ Added ${good.map((g) => `${g.count} → $${g.rewardUsd.toFixed(2)}`).join(", ")}.`);
    await refMilestoneView(ctx);
    return true;
  }
  if (awaiting === "admin_ref_months") {
    const m = Number(text.trim());
    if (!Number.isInteger(m) || m < 0 || m > 120) { ctx.session.awaiting = "admin_ref_months"; await ctx.reply("Send a number of months between 0 and 120 (0 = lifetime)."); return true; }
    await setReferralCommissionMonths(m);
    flash(ctx, m > 0 ? `✅ Repeat commission now runs for <b>${m} month${m === 1 ? "" : "s"}</b> after a friend's first purchase.` : "✅ Repeat commission now runs for <b>life</b>.");
    await refRatesView(ctx);
    return true;
  }
  if (awaiting === "admin_ref_first" || awaiting === "admin_ref_repeat") {
    const kind = awaiting === "admin_ref_repeat" ? "repeat" : "first";
    const pct = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) { await askStep(ctx, "Please send a percentage between 0 and 100, e.g. 5"); ctx.session.awaiting = awaiting; return true; }
    await setReferralRate(kind, pct);
    await ctx.reply(`✅ ${kind === "repeat" ? "Repeat" : "First-purchase"} referral reward set to <b>${pct}%</b>.`, { parse_mode: "HTML" });
    await refRatesView(ctx);
    return true;
  }
  if (awaiting === "admin_pin") {
    const pid = ctx.session.admProductId ?? ""; ctx.session.admProductId = undefined;
    const rank = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    if (!Number.isFinite(rank)) { await askStep(ctx, "Please send a whole number, e.g. 100 (or 0 to unpin)."); ctx.session.awaiting = "admin_pin"; return true; }
    await setProductPinRank(pid, rank);
    await ctx.reply(rank > 0 ? `📌 Pinned with priority <b>${rank}</b> — it now shows nearer the top.` : "📌 Unpinned — back to default order.", { parse_mode: "HTML" });
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_price_user") {
    const found = await resolveUserByTelegramId(text.trim());
    if (!found) { await askStep(ctx, "❌ No customer found. Send their @username or Telegram numeric ID (they must have used the bot)."); ctx.session.awaiting = "admin_price_user"; return true; }
    ctx.session.priceUserId = found.id;
    ctx.session.priceUserLabel = found.label;
    ctx.session.awaiting = "admin_price_amount";
    await askStep(ctx, `💲 Price for <b>${escapeHtml(found.label)}</b>? Send the amount in the customer's currency, e.g. <code>9.99</code>.`);
    return true;
  }
  if (awaiting === "admin_price_amount") {
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(val) || val <= 0) { await askStep(ctx, "Please send a valid price, e.g. 9.99"); ctx.session.awaiting = "admin_price_amount"; return true; }
    ctx.session.priceAmountMinor = Math.round(val * 100);
    ctx.session.awaiting = null;
    await customPriceChannelPrompt(ctx);
    return true;
  }

  if (awaiting === "admin_product_input") {
    const pid = ctx.session.admProductId ?? "";
    const raw = text.trim();
    const label = raw === "-" ? null : raw.replace(/[<>]/g, "").slice(0, 60);
    if (!pid) return true;
    await setProductCustomerInputLabel(pid, label);
    await ctx.reply(label
      ? `✅ Customers will be asked for <b>${escapeHtml(label)}</b> after paying for this product. Make sure it's set to <b>manual delivery</b> — you complete it with ✅ Mark done.`
      : "✅ Turned off — customers won't be asked for anything.", { parse_mode: "HTML" });
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_rs_reject") {
    const appId = ctx.session.rsRejectId;
    ctx.session.rsRejectId = undefined;
    const note = text.trim() === "-" ? null : text.trim().slice(0, 300);
    const r = appId ? await reviewResellerApplication(appId, false, `tg:${ctx.from?.id ?? "?"}`, note) : { ok: false };
    await ctx.reply(r.ok ? "❌ Rejected — the applicant has been told." : "That application was already handled.");
    await resellerAppsView(ctx);
    return true;
  }
  if (awaiting === "admin_tr_key") {
    const provider = ctx.session.trProvider ?? "libre";
    ctx.session.trProvider = undefined;
    // An API key: off the chat at once.
    await ctx.deleteMessage().catch(() => undefined);
    const key = text.trim() === "-" ? undefined : text.trim();
    if (provider === "google" || provider === "deepl") {
      // Standard endpoints — no second step, and the key is never parked in the session.
      await setTranslateCreds(provider, undefined, key);
      const r = await testTranslation("hi").catch(() => ({ ok: false, text: "test failed" }));
      await ctx.reply(r.ok
        ? `✅ <b>${provider === "google" ? "Google Translate" : "DeepL"} connected</b> (key saved encrypted).\nTest → हिन्दी: <i>${escapeHtml(r.text)}</i>\n\nCustomers who pick a language in 🌐 Language now see every screen in it.`
        : `⚠️ Saved, but the test failed:\n<code>${escapeHtml(r.text)}</code>\n\nCheck the key, and that the <b>Cloud Translation API</b> is enabled for its project (Google Cloud → APIs & Services).`, { parse_mode: "HTML" });
      return true;
    }
    ctx.session.awaiting = "admin_tr_url";
    ctx.session.trKey = key;
    await askStep(ctx, "🌐 Send the API <b>endpoint URL</b>, or <code>-</code> to use the provider default:");
    ctx.session.trProvider = provider;
    return true;
  }
  if (awaiting === "admin_tr_url") {
    const provider = ctx.session.trProvider ?? "libre";
    const key = ctx.session.trKey;
    ctx.session.trProvider = undefined;
    ctx.session.trKey = undefined;
    const url = text.trim() === "-" ? undefined : text.trim();
    await setTranslateCreds(provider, url, key);
    await ctx.reply(`✅ Auto-translate set to <b>${provider}</b>. Product names now follow each customer's language.`, { parse_mode: "HTML" });
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_bnpl_user") {
    const uid = ctx.session.userTarget ?? ""; ctx.session.userTarget = undefined;
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!uid || !Number.isFinite(val) || val < 0) { await ctx.reply("Couldn't set that limit."); return true; }
    await setBnplLimit(uid, Math.round(val * 100));
    await ctx.reply(val > 0 ? `🕒 BNPL limit set to <b>${val.toFixed(2)}</b>.` : "🕒 BNPL limit removed.", { parse_mode: "HTML" });
    await userDetailView(ctx, uid);
    return true;
  }
  if (awaiting === "admin_bnpl_add" || awaiting === "admin_bnpl_deduct") {
    const uid = ctx.session.userTarget ?? ""; ctx.session.userTarget = undefined;
    const sign = awaiting === "admin_bnpl_add" ? 1 : -1;
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!uid) { await ctx.reply("That customer expired — open their profile again."); return true; }
    if (!Number.isFinite(val) || val <= 0) {
      // Keep the target so a typo costs one message, not the whole flow.
      ctx.session.userTarget = uid; ctx.session.awaiting = awaiting;
      await askStep(ctx, "Send a positive amount, e.g. <code>10</code>:");
      return true;
    }
    const r = await adjustBnplLimit(uid, sign * Math.round(val * 100)).catch(() => null);
    if (!r) { await ctx.reply("Couldn't update that customer."); return true; }
    // `appliedMinor` is what actually moved: a deduction larger than the limit
    // is clamped at 0 rather than going negative, and the admin should be told.
    const moved = Math.abs(r.appliedMinor) / 100;
    const short = sign < 0 && moved < val;
    await ctx.reply(
      [
        sign > 0 ? `➕ Added <b>${moved.toFixed(2)}</b>.` : `➖ Deducted <b>${moved.toFixed(2)}</b>.`,
        short ? "<i>(their limit was smaller — it is now 0)</i>" : "",
        `🕒 BNPL limit: <b>${(r.limitMinor / 100).toFixed(2)} ${r.currency}</b> · owed: <b>${(r.outstandingMinor / 100).toFixed(2)}</b> · available: <b>${(r.availableMinor / 100).toFixed(2)}</b>`,
      ].filter(Boolean).join("\n"),
      { parse_mode: "HTML" },
    );
    await userDetailView(ctx, uid);
    return true;
  }
  if (awaiting === "admin_bnpl_settle") {
    const uid = ctx.session.userTarget ?? ""; ctx.session.userTarget = undefined;
    if (!uid) { await ctx.reply("That customer expired — open their profile again."); return true; }
    const raw = text.trim().toLowerCase();
    const all = raw === "all" || raw === "full" || raw === "sab" || raw === "pura";
    const val = Number.parseFloat(raw.replace(/[^0-9.]/g, ""));
    if (!all && (!Number.isFinite(val) || val <= 0)) {
      ctx.session.userTarget = uid; ctx.session.awaiting = "admin_bnpl_settle";
      await askStep(ctx, "Send a positive amount, e.g. <code>30</code> — or <code>all</code> to clear the whole balance:");
      return true;
    }
    const r = await settleBnplManual(uid, all ? null : Math.round(val * 100), ctx.user?.id ?? null).catch(() => null);
    if (!r) { await ctx.reply("Couldn't record that payment."); return true; }
    // What actually cleared, not what was typed: paying more than is owed
    // settles the debt and no more.
    const paid = r.settledMinor / 100;
    const over = !all && paid < val;
    await ctx.reply(
      [
        `💵 Recorded <b>${paid.toFixed(2)} ${r.currency}</b> as paid.`,
        over ? "<i>(they owed less than that — only the balance was cleared)</i>" : "",
        r.outstandingMinor === 0
          ? "✅ Nothing outstanding now."
          : `🕒 Still owed: <b>${(r.outstandingMinor / 100).toFixed(2)}</b> · available: <b>${(r.availableMinor / 100).toFixed(2)}</b>`,
      ].filter(Boolean).join("\n"),
      { parse_mode: "HTML" },
    );
    await userDetailView(ctx, uid);
    return true;
  }
  if (awaiting === "admin_sup_docs") {
    const sid = ctx.session.supTarget ?? ""; ctx.session.supTarget = undefined;
    if (!sid) { await ctx.reply("That supplier expired — open Vendor APIs again."); return true; }
    const docsText = text.trim();
    inBackground(ctx, "<b>Reading the docs and running a live check…</b>", async () => {
      const r = await learnSupplierDocs(sid, docsText);
      return { text: r.detail, kb: r.ok ? new InlineKeyboard().add(sbtn("🔄 Sync now", cb("adm", "supsync", sid), "success")).row().text("◀️ Suppliers", cb("adm", "sups")) : supFixKb(sid) };
    });
    return true;
  }
  if (awaiting === "admin_fup_text") {
    await setFollowupConfig({ text: composeBroadcastHtml(ctx) });
    await ctx.reply("✅ Message saved. Tap 📤 Send me a preview to see it.");
    await handleAdminCallback(ctx, "fup", []);
    return true;
  }
  if (awaiting === "admin_fup_delay") {
    const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    await setFollowupConfig({ delayMins: Number.isFinite(n) ? Math.min(n, 10080) : 60 });
    await ctx.reply(`⏱ Delay set to <b>${Number.isFinite(n) ? Math.min(n, 10080) : 60}</b> minutes.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "fup", []);
    return true;
  }
  if (awaiting === "admin_fup_btn") {
    if (text.trim() === "-") {
      await setFollowupConfig({ btnText: null, btnUrl: null });
      await ctx.reply("🔗 Button removed.");
    } else {
      const [label, url] = text.split("|").map((x) => x.trim());
      if (!label || !url || !/^https?:\/\//i.test(url)) {
        ctx.session.awaiting = "admin_fup_btn";
        await askStep(ctx, "⚠️ Use <code>Label | https://link</code> — the link must start with <code>https://</code>.");
        return true;
      }
      await setFollowupConfig({ btnText: label.slice(0, 40), btnUrl: url });
      await ctx.reply(`🔗 Button set: <b>${escapeHtml(label)}</b> → ${escapeHtml(url)}`, { parse_mode: "HTML" });
    }
    await handleAdminCallback(ctx, "fup", []);
    return true;
  }
  if (awaiting === "admin_rev_reply") {
    const rid = ctx.session.revTarget ?? ""; ctx.session.revTarget = undefined;
    const ok = await replyToReview(rid, text.trim());
    await ctx.reply(ok ? "💬 Reply saved — it shows under that review." : "Couldn't save that reply.");
    await handleAdminCallback(ctx, "revs", ["1"]);
    return true;
  }
  if (awaiting === "admin_tst_search") {
    ctx.session.tstSearch = text.trim().slice(0, 60);
    await handleAdminCallback(ctx, "tst", ["1"]);
    return true;
  }
  if (awaiting === "admin_tst_name") {
    ctx.session.tstDraft = { ...(ctx.session.tstDraft ?? {}), customerName: text.trim().slice(0, 120) };
    ctx.session.awaiting = "admin_tst_body";
    await askStep(ctx, "💬 <b>Step 2/5</b> — send the testimonial <b>text</b> exactly as the customer wrote it:");
    return true;
  }
  if (awaiting === "admin_tst_body") {
    ctx.session.tstDraft = { ...(ctx.session.tstDraft ?? {}), body: text.trim().slice(0, 2000) };
    ctx.session.awaiting = "admin_tst_rating";
    await askStep(ctx, "⭐ <b>Step 3/5</b> — send the rating they gave, <code>1</code>–<code>5</code>:");
    return true;
  }
  if (awaiting === "admin_tst_rating") {
    const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    ctx.session.tstDraft = { ...(ctx.session.tstDraft ?? {}), rating: Number.isFinite(n) ? Math.min(5, Math.max(1, n)) : 5 };
    ctx.session.awaiting = "admin_tst_product";
    await askStep(ctx, "📦 <b>Step 4/5</b> — which <b>product</b> is it about? Send the name, or <code>-</code> to skip:");
    return true;
  }
  if (awaiting === "admin_tst_product") {
    ctx.session.tstDraft = { ...(ctx.session.tstDraft ?? {}), productName: text.trim() === "-" ? null : text.trim().slice(0, 200) };
    ctx.session.awaiting = "admin_tst_source";
    await askStep(ctx, [
      "📄 <b>Step 5/5</b> — where did this feedback come from?",
      "",
      "e.g. <code>Telegram DM 04 Aug</code>, <code>email from asif@…</code>, <code>screenshot in group</code>",
      "",
      "<i>Required, so every published quote is traceable to real feedback you received.</i>",
    ].join("\n"));
    return true;
  }
  if (awaiting === "admin_tst_source") {
    const d = ctx.session.tstDraft ?? {};
    ctx.session.tstDraft = undefined;
    if (!d.customerName || !d.body) { await ctx.reply("Draft incomplete — start again from 💬 Testimonials."); return true; }
    try {
      const r = await createTestimonial(
        { customerName: d.customerName, body: d.body, rating: d.rating ?? 5, productName: d.productName ?? null, source: text.trim(), status: "DRAFT" },
        "bot-admin",
      );
      await ctx.reply(
        [
          "✅ <b>Saved as draft.</b>",
          r.spamScore >= 40 ? `⚠️ Spam score <b>${r.spamScore}</b>/100 — worth a second look.` : "",
          "",
          "Open it to publish, pin or feature it.",
        ].filter(Boolean).join("\n"),
        { parse_mode: "HTML", reply_markup: new InlineKeyboard().text("💬 Open it", cb("adm", "tstv", r.id)).row().text("💬 All testimonials", cb("adm", "tst", "1")) },
      );
    } catch (e) {
      await ctx.reply(String(e).includes("SOURCE") ? "⚠️ A source is required." : "⚠️ Couldn't save that.");
    }
    return true;
  }
  if (awaiting === "admin_tst_order") {
    const tid = ctx.session.tstTarget ?? ""; ctx.session.tstTarget = undefined;
    const n = Number.parseInt(text.trim().replace(/[^0-9-]/g, ""), 10);
    await setTestimonialOrder(tid, Number.isFinite(n) ? n : 0, "bot-admin");
    await ctx.reply(`🔢 Order set to <b>${Number.isFinite(n) ? n : 0}</b>.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "tstv", [tid]);
    return true;
  }
  if (awaiting === "admin_tst_editbody") {
    const tid = ctx.session.tstTarget ?? ""; ctx.session.tstTarget = undefined;
    await updateTestimonial(tid, { body: text.trim() }, "bot-admin");
    await ctx.reply("✏️ Text updated.");
    await handleAdminCallback(ctx, "tstv", [tid]);
    return true;
  }
  if (awaiting === "admin_tst_import") {
    try {
      const r = await importTestimonials(text, "bot-admin");
      await ctx.reply(`📥 Imported <b>${r.added}</b>${r.skipped ? `, skipped <b>${r.skipped}</b> (missing name/text/source)` : ""}. They are PENDING until you publish them.`, { parse_mode: "HTML" });
    } catch {
      await ctx.reply("⚠️ That is not valid JSON. Export a file first to see the expected shape.");
    }
    await handleAdminCallback(ctx, "tst", ["1"]);
    return true;
  }
  if (awaiting === "admin_loy_tiers") {
    const tiers = text.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p[0])
      .map((p) => ({ name: p[0] ?? "", minSpendMinor: Math.round(Number.parseFloat((p[1] ?? "0").replace(/[^0-9.]/g, "")) * 100) || 0, perk: p[2] ?? "" }));
    if (tiers.length === 0) { await ctx.reply("⚠️ Couldn't read any tiers — use <code>Name | amount | perk</code> per line.", { parse_mode: "HTML" }); return true; }
    await setTiers(tiers);
    await ctx.reply(`🏆 Saved <b>${tiers.length}</b> tier(s).`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "loy", []);
    return true;
  }
  if (awaiting === "admin_gift_user") {
    const u = await resolveUserByTelegramId(text.trim().replace(/^@/, "")) ?? null;
    if (!u) {
      const byId = await getUserById(text.trim()).catch(() => null);
      if (!byId) { await ctx.reply("Couldn't find that customer. Send their @username or Telegram ID."); return true; }
      ctx.session.giftUser = byId.id;
    } else ctx.session.giftUser = u.id;
    ctx.session.awaiting = "admin_gift_title";
    await askStep(ctx, "🎁 What is the gift? (short title the customer will see, e.g. <code>Free 1-month Netflix</code>)");
    return true;
  }
  if (awaiting === "admin_gift_title") {
    ctx.session.giftTitle = text.trim().slice(0, 120);
    ctx.session.awaiting = "admin_gift_detail";
    await askStep(ctx, "📝 Any detail for them? Send <code>-</code> to skip.");
    return true;
  }
  if (awaiting === "admin_gift_detail") {
    const uid = ctx.session.giftUser ?? ""; const title = ctx.session.giftTitle ?? "";
    ctx.session.giftUser = undefined; ctx.session.giftTitle = undefined;
    if (!uid || !title) { await ctx.reply("Gift draft expired — start again from 🎁 Gifts."); return true; }
    await createGift(uid, title, text.trim() === "-" ? null : text.trim(), "bot-admin");
    await ctx.reply("🎁 <b>Gift created.</b> The customer has been notified — now send it to them and tap ✅ Mark delivered.", { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "gifts", []);
    return true;
  }
  if (awaiting === "admin_autop_hours") {
    const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    const a = await setAutoPromo({ everyHours: Number.isFinite(n) ? Math.max(1, n) : 12 });
    await ctx.reply(`⏱ Auto-Promo will post every <b>${a.everyHours}h</b>.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "autop", []);
    return true;
  }
  if (awaiting === "admin_spn_day") {
    const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    const c = await setSpinConfig({ maxSpinsPerDay: Number.isFinite(n) ? n : 3 });
    await ctx.reply(`🔁 Limit set to <b>${c.maxSpinsPerDay}</b> spins per customer per day.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "spncfg", []);
    return true;
  }
  if (awaiting === "admin_spn_min") {
    const v = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    const c = await setSpinConfig({ minSpendMinor: Math.max(0, Math.round((Number.isFinite(v) ? v : 10) * 100)) });
    await ctx.reply(`🎯 Orders under <b>${(c.minSpendMinor / 100).toFixed(2)}</b> now win nothing.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "spncfg", []);
    return true;
  }
  if (awaiting === "admin_spn_max") {
    const v = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    const c = await setSpinConfig({ maxRewardMinor: Math.max(1, Math.round((Number.isFinite(v) ? v : 0.01) * 100)) });
    await ctx.reply(`🎁 A single spin can now pay at most <b>${(c.maxRewardMinor / 100).toFixed(2)}</b>.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "spncfg", []);
    return true;
  }
  if (awaiting === "admin_spn_targets") {
    const nums = text.split(/[,\s]+/).map((x) => Math.round(Number.parseFloat(x.replace(/[^0-9.]/g, "")) * 100)).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length === 0) { await ctx.reply("⚠️ Send at least one amount, e.g. <code>50, 100</code>", { parse_mode: "HTML" }); return true; }
    const c = await setSpinConfig({ targetsMinor: nums });
    await ctx.reply(`🎯 Amounts set: ${c.targetsMinor.map((t) => (t / 100).toFixed(2)).join(" · ")}\nMax reward each: ${c.targetsMinor.map((t) => (Math.floor((t * c.rewardBp) / 10000) / 100).toFixed(2)).join(" · ")}`);
    await handleAdminCallback(ctx, "spncfg", []);
    return true;
  }
  if (awaiting === "admin_spn_days") {
    const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    const c = await setSpinConfig({ expiryDays: Number.isFinite(n) ? n : 14 });
    await ctx.reply(`⏳ Customers get <b>${c.expiryDays}</b> days.`, { parse_mode: "HTML" });
    await handleAdminCallback(ctx, "spncfg", []);
    return true;
  }
  if (awaiting === "admin_tool_adjust") {
    const pct = Number.parseFloat(text.trim().replace(/[^0-9.-]/g, ""));
    if (!Number.isFinite(pct) || pct === 0) { ctx.session.awaiting = "admin_tool_adjust"; await askStep(ctx, "Send a percentage, e.g. <code>10</code> or <code>-5</code>"); return true; }
    const r = await bulkAdjustPrices(pct, true);
    if (r.changed === 0) { await ctx.reply("Nothing would change."); return true; }
    ctx.session.toolPct = pct;
    await ctx.reply(
      [`📈 <b>${pct > 0 ? "+" : ""}${pct}%</b> would change <b>${r.changed}</b> price(s):`, "", ...r.sample.map((x) => `• ${escapeHtml(x)}`), "", "<i>Nothing is saved until you confirm.</i>"].join("\n"),
      { parse_mode: "HTML", reply_markup: new InlineKeyboard().add(sbtn(`✅ Apply ${pct > 0 ? "+" : ""}${pct}%`, cb("adm", "tladjgo"), "success")).row().text("✖️ Cancel", cb("adm", "m_tools")) },
    );
    return true;
  }
  if (awaiting === "admin_tool_key") {
    const t = await findOrderByKey(text);
    if (!t.found) { await ctx.reply("🔍 No match — that key or account is not in your stock."); return true; }
    await ctx.reply(
      [
        "🔍 <b>Key traced</b>",
        `📦 ${escapeHtml(t.product ?? "—")}`,
        `🏷 Type: ${t.kind === "DIGITAL_ACCOUNT" ? "account" : "license key"} · status <b>${t.status}</b>`,
        t.orderNumber ? `🧾 Order <b>${escapeHtml(t.orderNumber)}</b>` : "🧾 <i>Not sold — still in stock</i>",
        t.buyer ? `👤 ${escapeHtml(t.buyer)}  🆔 <code>${t.buyerTelegramId ?? "—"}</code>` : "",
        t.deliveredAt ? `📅 Delivered ${t.deliveredAt.toISOString().slice(0, 16).replace("T", " ")}` : "",
      ].filter(Boolean).join("\n"),
      { parse_mode: "HTML" },
    );
    return true;
  }
  if (awaiting === "admin_tool_risk") {
    const q = text.trim().replace(/^@/, "");
    const found = (await resolveUserByTelegramId(q)) ?? null;
    const uid = found?.id ?? (await getUserById(q).catch(() => null))?.id ?? null;
    if (!uid) { await ctx.reply("Couldn't find that customer."); return true; }
    const r = await customerRisk(uid);
    if (!r) { await ctx.reply("Couldn't build a profile for them."); return true; }
    const bar = r.score >= 60 ? "🔴" : r.score >= 30 ? "🟡" : "🟢";
    await ctx.reply(
      [
        `🛡 <b>${escapeHtml(r.label)}</b>`,
        `${bar} Risk score <b>${r.score}</b>/100`,
        "",
        `📦 Orders: <b>${r.orders}</b> · ✅ completed <b>${r.completed}</b>`,
        `🔄 Replacement claims: <b>${r.claims}</b> (approved <b>${r.claimsApproved}</b>)`,
        `↩️ Refunds: <b>${r.refunds}</b>`,
        `📅 Account age: <b>${r.accountAgeDays}</b> day(s)`,
        r.flags.length ? `\n⚠️ <b>Flags</b>\n${r.flags.map((f) => `• ${escapeHtml(f)}`).join("\n")}` : "\n✅ No flags",
      ].join("\n"),
      { parse_mode: "HTML" },
    );
    return true;
  }
  if (awaiting === "admin_fx_surcharge") {
    const v = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(v) || v < 0) { ctx.session.awaiting = "admin_fx_surcharge"; await askStep(ctx, "Send a percentage, e.g. <code>5</code>"); return true; }
    const bp = await setInrSurchargeBp(Math.round(v * 100));
    const rate = await getInrPerUsdt();
    await ctx.reply(
      [
        `✅ INR surcharge set to <b>${(bp / 100).toFixed(1)}%</b>.`,
        "",
        `\$10.00 now prices at <b>₹${(1000 * rate * (10000 + bp) / 10000 / 100).toFixed(2)}</b>.`,
        "",
        "New prices and any derived INR price use it immediately. Existing INR prices you typed by hand are unchanged — re-save a product to re-derive.",
      ].join("\n"),
      { parse_mode: "HTML" },
    );
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_fx_rate") {
    const v = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(v) || v <= 0) {
      ctx.session.awaiting = "admin_fx_rate";
      await askStep(ctx, "Please send a positive number, e.g. <code>100</code>");
      return true;
    }
    await setInrPerUsdt(v);
    await ctx.reply(
      [
        `✅ Rate set: <b>${v} INR = 1 USD (USDT)</b>`,
        "",
        `₹${v} → <b>$1.00</b>`,
        `$3.00 → <b>₹${(v * 3).toFixed(2)}</b>`,
        "",
        "Applies immediately to wallet deductions, UPI top-up credits, Binance quotes and price display.",
      ].join("\n"),
      { parse_mode: "HTML" },
    );
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_p_manqty") {
    const pid = ctx.session.admProductId ?? "";
    if (text.trim() === "-") {
      await setProductManualStock(pid, null);
      await ctx.reply("♾ Quantity set to <b>unlimited</b> — this manual product never shows sold out.", { parse_mode: "HTML" });
    } else {
      const before = await getProductBriefById(pid).catch(() => null);
      const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
      const qty = Number.isFinite(n) ? n : 0;
      await setProductManualStock(pid, qty);
      // Stock went UP → customers hear "📣 N new stock added for …" (with the
      // live stock and any bulk deal), for own AND supplier products.
      const prev = before?.manualStock ?? 0;
      const added = qty - prev;
      const ann = added > 0 && before?.status === "ACTIVE"
        ? await announceRestock(pid, added, { createdById: "bot-admin" }).catch(() => ({ announced: false, targets: 0 }))
        : { announced: false, targets: 0 };
      await ctx.reply(
        [
          `🔢 Quantity set to <b>${qty}</b>. It counts down with each sale.`,
          before?.supplierId ? "<i>Supplier product: customers see the lower of this and the vendor's own stock.</i>" : "",
          ann.announced ? `📣 “${added} new stock added” sent to <b>${ann.targets ?? 0}</b> customers.` : added > 0 && before?.status !== "ACTIVE" ? "ℹ️ Not announced — the product is hidden. Show it, then use 📣 Announce restock." : "",
        ].filter(Boolean).join("\n"),
        { parse_mode: "HTML" },
      );
    }
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_reuseqty") {
    const pid = ctx.session.admProductId ?? "";
    if (text.trim() === "-") {
      await setProductReusableStock(pid, null);
      await ctx.reply("♾ Quantity set to <b>unlimited</b> — it will never run out.", { parse_mode: "HTML" });
    } else {
      const before = await getProductBriefById(pid).catch(() => null);
      const n = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
      await setProductReusableStock(pid, Number.isFinite(n) ? n : 0);
      const added = (Number.isFinite(n) ? n : 0) - (before?.reusableStock ?? 0);
      if (added > 0 && before?.status === "ACTIVE") {
        const ann = await announceRestock(pid, added, { createdById: "bot-admin" }).catch(() => ({ announced: false, targets: 0 }));
        if (ann.announced) await ctx.reply(`📣 “${added} new stock added” sent to <b>${ann.targets ?? 0}</b> customers.`, { parse_mode: "HTML" });
      }
      await ctx.reply(`🔢 Quantity set to <b>${Number.isFinite(n) ? n : 0}</b>. It counts down with each sale.`, { parse_mode: "HTML" });
    }
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_reuse") {
    const pid = ctx.session.admProductId ?? "";
    if (text.trim() === "-") {
      await setProductReusableSecret(pid, null);
      await ctx.reply("♾ Turned off — this product uses normal stock again.");
    } else {
      await setProductReusableSecret(pid, text.trim());
      await ctx.reply("♾ Saved. Every buyer now receives this same value, and the product will never show out of stock.");
    }
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_p_warrantydays") {
    const pid = ctx.session.admProductId ?? "";
    if (!pid) { await ctx.reply("That product expired — open it again."); return true; }
    const hours = parseDurationHours(text);
    if (hours === undefined) {
      // Keep the target so a typo costs one message, not the whole flow.
      ctx.session.admProductId = pid; ctx.session.awaiting = "admin_p_warrantydays";
      await askStep(ctx, DURATION_PROMPT("❌ Didn't understand that. Send the <b>replacement window</b>"));
      return true;
    }
    await setProductWarrantyHours(pid, hours);
    await ctx.reply(hours ? `⏱ Replacement window set to <b>${formatDuration(hours)}</b>.` : "⏱ Warranty has <b>no time limit</b> now.", { parse_mode: "HTML" });
    await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_variant_validity") {
    const vid = ctx.session.admVariantId ?? ""; ctx.session.admVariantId = undefined;
    const pid = ctx.session.admProductId ?? "";
    if (!vid) { await ctx.reply("That variant expired — open the product again."); return true; }
    const hours = parseDurationHours(text);
    if (hours === undefined) {
      ctx.session.admVariantId = vid; ctx.session.awaiting = "admin_variant_validity";
      await askStep(ctx, DURATION_PROMPT("❌ Didn't understand that. Send how long it stays <b>valid</b>"));
      return true;
    }
    await setVariantValidityHours(vid, hours);
    await ctx.reply(
      hours
        ? `⏳ Validity set to <b>${formatDuration(hours)}</b> from delivery.\n<i>Applies to items delivered from now on; already-delivered items keep the expiry they were given.</i>`
        : "⏳ Validity cleared — we set no expiry of our own on this variant.",
      { parse_mode: "HTML" },
    );
    if (pid) await productView(ctx, pid);
    return true;
  }
  if (awaiting === "admin_totp_confirm") {
    await ctx.deleteMessage().catch(() => undefined);
    if (!(await confirmAdminTotp(text))) {
      ctx.session.awaiting = "admin_totp_confirm";
      await ctx.reply("❌ That code didn't match — 2FA is still OFF. Send the current code from the app, or tap 🔄 Start again.");
      return true;
    }
    await ctx.reply("🔒 <b>Two-factor login is ON.</b>\n\nFrom now on, signing in needs your passcode and a code from your app. Keep that setup key somewhere safe.", { parse_mode: "HTML" });
    await twoFaView(ctx);
    return true;
  }
  if (awaiting === "admin_totp_disable") {
    await ctx.deleteMessage().catch(() => undefined);
    if (!(await disableAdminTotp(text))) {
      await ctx.reply("❌ Wrong code — 2FA is still ON.");
      return true;
    }
    await ctx.reply("🔓 Two-factor login is OFF. Your passcode is now the only protection on the panel.");
    await twoFaView(ctx);
    return true;
  }
  if (awaiting === "admin_cat_new") {
    const c = await createCategoryQuick(text.slice(0, 120));
    await ctx.reply(`✅ Category “${escapeHtml(c.name)}” created. Now pick the products that belong in it.`, { parse_mode: "HTML" });
    ctx.session.catTarget = c.id;
    ctx.session.catSelected = [];
    ctx.session.catPage = 1;
    ctx.session.catFilter = "none";
    await categoriseView(ctx);
    return true;
  }
  if (awaiting === "admin_cat_emoji") {
    const id = ctx.session.catTarget ?? "";
    await setCategoryEmoji(id, text.trim() === "-" ? null : text.trim());
    await ctx.reply(text.trim() === "-" ? "😀 Emoji removed." : `😀 Tile emoji set to ${escapeHtml(text.trim().slice(0, 8))}`, { parse_mode: "HTML" });
    await categoriesAdminView(ctx);
    return true;
  }
  if (awaiting === "admin_cat_rename") {
    await renameCategory(ctx.session.catTarget ?? "", text);
    await ctx.reply("✏️ Renamed.");
    await categoriesAdminView(ctx);
    return true;
  }
  if (awaiting === "admin_catlist_search") {
    ctx.session.catListSearch = text.trim() === "-" ? undefined : text.trim().slice(0, 40) || undefined;
    ctx.session.catListPage = 1;
    if (ctx.session.catListFor === "shop") await shopLayoutView(ctx); else await categoriesAdminView(ctx);
    return true;
  }
  if (awaiting === "admin_cat_search") {
    ctx.session.catSearch = text.trim() === "-" ? undefined : text.trim().slice(0, 40);
    ctx.session.catPage = 1;
    await categoriseView(ctx);
    return true;
  }
  if (awaiting === "admin_margin_floor") {
    const v = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
    const bp = await setMarginFloorBp(Number.isFinite(v) ? v * 100 : 1_000);
    await ctx.reply(`🎯 Margin floor set to <b>${(bp / 100).toFixed(1)}%</b>.`, { parse_mode: "HTML" });
    await thinMarginView(ctx);
    return true;
  }
  if (awaiting === "admin_qual_threshold") {
    const v = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
    const cfg = await saveQualityConfig({ thresholdBp: Number.isFinite(v) ? Math.round(v * 100) : 2_500 });
    await ctx.reply(`📉 Threshold set to <b>${(cfg.thresholdBp / 100).toFixed(1)}%</b>.`, { parse_mode: "HTML" });
    await qualityView(ctx);
    return true;
  }
  if (awaiting === "admin_recov_minutes") {
    const v = Number.parseInt(text.replace(/[^0-9]/g, ""), 10);
    const cfg = await saveRecoveryConfig({ afterMinutes: Number.isFinite(v) && v > 0 ? v : 20 });
    await ctx.reply(`⏱ Reminders will be sent <b>${cfg.afterMinutes} minutes</b> after checkout starts.`, { parse_mode: "HTML" });
    await recoveryView(ctx);
    return true;
  }
  if (awaiting === "admin_variant_cost") {
    const vid = ctx.session.admVariantId ?? "";
    ctx.session.admVariantId = undefined;
    if (text.trim() === "-") {
      await setVariantCost(vid, null);
      await ctx.reply("💰 Cost cleared.");
    } else {
      const v = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
      if (!Number.isFinite(v) || v < 0) { await ctx.reply("Send a number like 1.80, or - to clear."); return true; }
      await setVariantCost(vid, Math.round(v * 100));
      await ctx.reply(`💰 Cost set to <b>$${v.toFixed(2)}</b> per unit. Margin is now tracked for this product.`, { parse_mode: "HTML" });
    }
    await thinMarginView(ctx);
    return true;
  }
  if (awaiting === "admin_ticket_reply") {
    const tid = ctx.session.ticketId ?? "";
    ctx.session.ticketId = undefined;
    const r = await adminReplyTicket(tid, text);
    await ctx.reply(r.ok ? `📨 Sent to the customer on ticket <b>${r.ticketNumber}</b>.` : "Could not find that ticket.", { parse_mode: "HTML" });
    if (r.ok) await ticketDetailView(ctx, tid);
    return true;
  }
  if (awaiting === "admin_reject_note") {
    const rid = ctx.session.admReplaceId ?? "";
    ctx.session.admReplaceId = undefined;
    const note = text.trim() === "-" ? undefined : text.trim().slice(0, 400);
    const res = await rejectReplacement(rid, note);
    await ctx.reply(res.ok ? "❌ Request declined — the customer has been told." : "Could not update that request.");
    await replacementsListView(ctx);
    return true;
  }
  if (awaiting === "admin_bp_value") {
    const field = ctx.session.bpField ?? "";
    ctx.session.bpField = undefined;
    await ctx.deleteMessage().catch(() => undefined); // credentials must not linger in the chat
    if (!field) { await ctx.reply("Lost track of which field that was — start again."); return true; }
    await setUpiProvider({ [field]: text } as never);
    flash(ctx, `✅ <b>${escapeHtml(field)}</b> saved.`);
    await bharatpeView(ctx);
    return true;
  }

  if (awaiting === "admin_upi_auto_cap") {
    const rupees = Number.parseFloat(text.replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(rupees) || rupees <= 0) { await askStep(ctx, "Please send a number, e.g. 500"); ctx.session.awaiting = "admin_upi_auto_cap"; return true; }
    await setUpiAutoApprove((await getUpiAutoPolicy()).enabled, Math.round(rupees * 100));
    flash(ctx, `✏️ Auto-delivery limit set to <b>₹${rupees.toFixed(0)}</b>.`);
    await upiAutoView(ctx);
    return true;
  }

  if (awaiting === "admin_p_restock_qty") {
    const pid = ctx.session.admProductId ?? "";
    ctx.session.admProductId = undefined;
    const qty = Number.parseInt(text.replace(/[^0-9]/g, ""), 10);
    if (!pid) { await ctx.reply("Lost track of that product — open it again."); return true; }
    if (!Number.isFinite(qty) || qty < 1 || qty > 1_000_000) {
      ctx.session.admProductId = pid;
      ctx.session.awaiting = "admin_p_restock_qty";
      await ctx.reply("Send just the number of units added, e.g. 50.");
      return true;
    }
    const r = await announceRestock(pid, qty, { createdById: "bot-admin" }).catch(() => ({ announced: false, targets: 0 }));
    flash(ctx, r.announced ? `📣 “${qty} new stock added” sent to <b>${r.targets ?? 0}</b> customers.` : "⚠️ Couldn't announce — the product must be shown (👁) first.");
    await handleAdminCallback(ctx, "prod", [pid]);
    return true;
  }
  if (awaiting === "admin_p_bulk") {
    const pid = ctx.session.admProductId ?? "";
    ctx.session.admProductId = undefined;
    if (!pid) { await ctx.reply("Lost track of that product — open it again."); return true; }
    if (/^off$/i.test(text)) {
      await setProductBulkTiers(pid, []);
      flash(ctx, "📦 Bulk discounts removed.");
      await handleAdminCallback(ctx, "prod", [pid]);
      return true;
    }
    // One tier per line. Bad lines are reported rather than silently dropped —
    // an operator who mistypes a rung should not discover it from a customer.
    // "10 5" / "10 5%" = percent; "10 $2.5", "10 2.5$", "10 usd 2.5" = fixed
    // USD price; "10 ₹150", "10 rs 150" = fixed INR price (the other currency
    // is filled in at today's rate).
    const tiers: Array<{ minQty: number; percentBp: number; fixed?: { USD?: number; INR?: number } }> = [];
    const bad: string[] = [];
    for (const line of text.split(/[\n,;]+/).map((l) => l.trim()).filter(Boolean)) {
      const m = line.match(/^(\d+)\s*\+?\s*(?:[-=:→>@x]+\s*)?(\$|usdt?|₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)\s*(%|\$|usdt?|₹|rs\.?|inr)?\s*(?:each|\/\s*unit)?$/i);
      const qty = m ? Number.parseInt(m[1]!, 10) : NaN;
      const num = m ? Number.parseFloat(m[3]!) : NaN;
      const unit = ((m?.[2] ?? m?.[4] ?? "") as string).toLowerCase();
      if (!Number.isFinite(qty) || qty < 2 || !Number.isFinite(num) || num <= 0) { bad.push(line); continue; }
      const isUsd = unit === "$" || unit.startsWith("usd");
      const isInr = unit === "₹" || unit.startsWith("rs") || unit === "inr";
      if (isUsd || isInr) {
        const minor = Math.round(num * 100);
        const fixed = isUsd
          ? { USD: minor, INR: convertMinor(minor, "USD", "INR") }
          : { INR: minor, USD: convertMinor(minor, "INR", "USD") };
        tiers.push({ minQty: qty, percentBp: 0, fixed });
        continue;
      }
      if (num > 90) { bad.push(line); continue; }
      tiers.push({ minQty: qty, percentBp: Math.round(num * 100) });
    }
    if (tiers.length === 0) {
      ctx.session.admProductId = pid;
      ctx.session.awaiting = "admin_p_bulk";
      await ctx.reply("None of those lines looked like a tier. Use <code>10 5%</code> for a percent or <code>10 $2.5</code> for a fixed price per unit — one per line, quantity 2 or more.", { parse_mode: "HTML" });
      return true;
    }
    // Later rungs must not be worth less than earlier ones, or a bulk buyer
    // would pay more than a smaller order.
    const sorted = [...tiers].sort((a, b) => a.minQty - b.minQty);
    const pctOnly = sorted.filter((t) => !t.fixed);
    const regressions = pctOnly.filter((t, i) => i > 0 && t.percentBp < pctOnly[i - 1]!.percentBp);
    await setProductBulkTiers(pid, tiers);
    // A new or changed deal is news: announce it ("🔥 BULK DISCOUNT ACTIVE").
    const ann = await announceBulkDiscount(pid, { createdById: "bot-admin" }).catch(() => ({ announced: false, targets: 0 }));
    flash(ctx, [
      `📦 <b>${tiers.length} bulk tier(s) saved</b>${ann.announced ? ` · 🔥 announced to ${ann.targets ?? 0} customers` : ""}`,
      ...sorted.map((t) => t.fixed
        ? `• ${t.minQty}+ → <b>$${((t.fixed.USD ?? 0) / 100).toFixed(2)}</b> each (₹${((t.fixed.INR ?? 0) / 100).toFixed(2)})`
        : `• ${t.minQty}+ → ${(t.percentBp / 100).toFixed(t.percentBp % 100 === 0 ? 0 : 1)}% off`),
      ...(bad.length > 0 ? ["", `⚠️ Ignored: ${escapeHtml(bad.join(", ")).slice(0, 80)}`] : []),
      ...(regressions.length > 0 ? ["", "⚠️ A larger quantity has a smaller discount — buyers get the best tier they qualify for, so that rung will never apply."] : []),
    ].join("\n"));
    await handleAdminCallback(ctx, "prod", [pid]);
    return true;
  }

  if (awaiting === "maint_msg") {
    ctx.session.awaiting = undefined;
    await setMaintenance((await getMaintenance()).enabled, text);
    await ctx.reply("✅ Maintenance message updated.");
    await maintenanceView(ctx);
    return true;
  }

  if (awaiting === "sale_title") {
    ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), title: composeBroadcastHtml(ctx) };
    ctx.session.awaiting = "sale_body";
    await askStep(ctx, "Step 2 — send the <b>message</b> (premium emoji OK), or <code>-</code> to skip:");
    return true;
  }
  if (awaiting === "sale_body") {
    ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), body: text.trim() === "-" ? undefined : composeBroadcastHtml(ctx) };
    ctx.session.awaiting = null;
    await show(ctx, "Step 3 — add a button? Choose where it links:", saleTargetKb(), false);
    return true;
  }
  if (awaiting === "sale_url") {
    ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), btnUrl: text.trim() };
    ctx.session.awaiting = "sale_btntext";
    await askStep(ctx, "Send the <b>button label</b>:");
    return true;
  }
  if (awaiting === "sale_btntext") {
    ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), btnText: text.trim().slice(0, 40) };
    ctx.session.awaiting = null;
    await show(ctx, "Pick the <b>button colour</b>:", saleColourKb(), false);
    return true;
  }
  if (awaiting === "sale_timer") {
    const h = Number.parseInt(text.trim().replace(/[^0-9]/g, ""), 10);
    ctx.session.saleDraft = { ...(ctx.session.saleDraft ?? {}), endsHours: text.trim() === "-" || !Number.isFinite(h) ? undefined : h };
    ctx.session.awaiting = null;
    await show(ctx, "✅ Ready! Announce now, or set it to auto-announce:", saleFinalKb(), false);
    return true;
  }
  if (awaiting === "admin_flash_headline") {
    if (text.trim() === "-") { await setFlashHeadline(""); await ctx.reply("🔥 Flash headline reset to default."); await sendPanel(ctx, false); return true; }
    await setFlashHeadline(composeBroadcastHtml(ctx));
    await ctx.reply("✅ Flash sale headline saved — it'll lead every flash-sale announcement.");
    await sendPanel(ctx, false);
    return true;
  }
  if (awaiting === "admin_prod_search") {
    ctx.session.prodSearch = text.trim().slice(0, 60) || undefined;
    await productsView(ctx, 1);
    return true;
  }
  if (awaiting === "admin_user_lookup") {
    const u = await getUserSummary(text.trim());
    if (!u) { await ctx.reply("❌ No customer found. Send their @username or Telegram numeric ID."); return true; }
    await userDetailView(ctx, u.id);
    return true;
  }
  if (awaiting === "admin_user_addbal" || awaiting === "admin_user_deductbal") {
    const target = ctx.session.userTarget ?? ""; ctx.session.userTarget = undefined;
    const sign = awaiting === "admin_user_deductbal" ? -1 : 1;
    const val = Number.parseFloat(text.trim().replace(/[^0-9.]/g, ""));
    // An amount past the cap turns into a minor-unit value the wallet column
    // cannot hold, and the credit fails deep inside Prisma with no explanation.
    if (!target || !Number.isFinite(val) || val <= 0 || val > MAX_PRICE_MAJOR) { await ctx.reply("Please send a valid amount, e.g. 10."); return true; }
    const r = await adjustUserWalletById(target, sign * Math.round(val * 100), ctx.user?.id);
    await ctx.reply(r.ok
      ? `✅ ${sign > 0 ? "Added" : "Deducted"} ${val.toFixed(2)}. New balance: <b>${(Number(r.newBalanceMinor) / 100).toFixed(2)} ${r.currency}</b>.`
      : r.reason === "INSUFFICIENT_BALANCE" ? "❌ The wallet doesn't have that much — a deduction can't take it below zero." : "❌ Could not adjust.", { parse_mode: "HTML" });
    await userDetailView(ctx, target);
    return true;
  }
  if (awaiting === "admin_wallet_adj") {
    const parts = text.split(/\s+/);
    const identifier = parts[0] ?? "";
    const amt = Number.parseFloat(parts[1] ?? "");
    if (!identifier || !Number.isFinite(amt) || amt === 0 || Math.abs(amt) > MAX_PRICE_MAJOR) {
      await ctx.reply("Format: <id or @user> <amount>. Example: 123456789 500");
      return true;
    }
    const res = await adjustUserWallet(identifier, Math.round(amt * 100), ctx.user?.id);
    if (!res.ok) await ctx.reply(res.reason === "INSUFFICIENT_BALANCE" ? "❌ The wallet doesn't have that much — a deduction can't take it below zero." : "❌ User not found. Use their Telegram numeric ID or @username (they must have used the bot).");
    else await ctx.reply(`✅ ${amt >= 0 ? "Credited" : "Debited"} ${escapeHtml(res.label ?? "")}. New balance: <b>${(Number(res.newBalanceMinor) / 100).toFixed(2)} ${res.currency}</b>.`, { parse_mode: "HTML" });
    await sendPanel(ctx, false);
    return true;
  }

  if (awaiting === "admin_broadcast") {
    const html = composeBroadcastHtml(ctx);
    if (!html.trim()) { await ctx.reply("Please send some text for the broadcast."); ctx.session.awaiting = "admin_broadcast"; return true; }
    ctx.session.bcBody = html;
    ctx.session.bcBtnText = undefined; ctx.session.bcBtnUrl = undefined;
    const kb = new InlineKeyboard()
      .text("📦 Attach a product", cb("adm", "bcprod")).row()
      .text("🏠 Attach Menu button", cb("adm", "bcmenu")).row()
      .text("📨 Send now (text only)", cb("adm", "bcsend")).row()
      .text("✖️ Cancel", cb("adm", "home"));
    // Listen for the photo this message invites (the step had already ended,
    // so the photo the admin sent next was dropped without a reply).
    if (!ctx.session.bcPhoto) ctx.session.awaiting = "admin_bc_photo";
    const media = ctx.session.bcPhoto ?? "";
    const attached = media.startsWith("video:") ? " 🎬 Video attached." : media.startsWith("animation:") ? " 🎬 GIF attached." : media ? " 🖼 Photo attached." : " Send a <b>photo, short video or GIF</b> now to attach one — or put a YouTube link in the text for a big video preview.";
    await ctx.reply(`📢 <b>Ready to send.</b>${attached}\n\nAttach a product or the menu, or send now:`, { parse_mode: "HTML", reply_markup: kb });
    return true;
  }

  return false;
}

/**
 * Add a batch of stock lines and STAY in "add stock" mode. Telegram splits a
 * long paste into several messages and big files have to be sent in parts;
 * leaving the mode after the first one silently dropped everything after it.
 */
async function importStockLines(ctx: Ctx, variantId: string, lines: string[], fileName: string | null): Promise<void> {
  const r = await addStock(variantId, lines);
  const unit = r.type === "DIGITAL_ACCOUNT" ? "account" : "key";
  const bits = [
    fileName ? `✅ Imported from <b>${escapeHtml(fileName)}</b>` : `✅ Added <b>${r.added}</b> ${unit}(s)`,
  ];
  if (fileName) bits.push(`📥 Read <b>${lines.length}</b> line(s) · ➕ added <b>${r.added}</b> ${unit}(s)`);
  if (r.relisted > 0) bits.push(`♻️ Re-listed <b>${r.relisted}</b> previously delivered ${unit}(s) — back on sale, not duplicated`);
  if (r.skipped > 0) bits.push(`⏭ Skipped <b>${r.skipped}</b> (already in stock, or unreadable)`);
  if (r.blocked.length > 0) {
    await ctx.reply(bits.join("\n"), { parse_mode: "HTML" });
    await askReAddBlocked(ctx, variantId, r.blocked, unit);
    return;
  }
  ctx.session.awaiting = "admin_addkeys";
  ctx.session.admVariantId = variantId;
  bits.push("", "➕ Send more lines or another file to keep adding, or tap Done.");
  await ctx.reply(bits.join("\n"), { parse_mode: "HTML", reply_markup: new InlineKeyboard().add(sbtn("✅ Done", cb("adm", "kvdone"), "success")) });
}

/** Download a file the admin sent, as text — UTF-8, UTF-8 BOM or UTF-16 (Windows Notepad "Unicode"). */
async function downloadText(ctx: Ctx, fileId: string): Promise<string | null> {
  const file = await ctx.api.getFile(fileId);
  if (!file.file_path) return null;
  const res = await fetch(`https://api.telegram.org/file/bot${loadConfig().BOT_TOKEN}/${file.file_path}`, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return null;
  const buf = new Uint8Array(await res.arrayBuffer());
  if (buf[0] === 0xff && buf[1] === 0xfe) return new TextDecoder("utf-16le").decode(buf.subarray(2));
  if (buf[0] === 0xfe && buf[1] === 0xff) return new TextDecoder("utf-16be").decode(buf.subarray(2));
  return new TextDecoder("utf-8").decode(buf).replace(/^\uFEFF/, "");
}

/**
 * Every file an ADMIN sends. Returns true when handled. Before this only a
 * stock .txt was understood; an image sent "as file", the testimonials.json the
 * bot itself asks for, and any second file were ignored without a word.
 */
export async function handleAdminDocument(ctx: Ctx): Promise<boolean> {
  const doc = ctx.message?.document;
  if (!doc) return false;
  const aw = ctx.session.awaiting;
  const name = doc.file_name ?? "file";
  const mime = doc.mime_type ?? "";
  const isImage = mime.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(name);

  if (aw === "admin_p_webimg") {
    if (!isImage) { await ctx.reply("🖼 That isn't an image. Send a photo (or a .jpg/.png file), or an https image link."); ctx.session.awaiting = "admin_p_webimg"; return true; }
    await addWebImageFromAdmin(ctx, { fileId: doc.file_id });
    return true;
  }
  if (aw === "admin_p_image") {
    if (!isImage) { await ctx.reply("🖼 That isn't an image. Send a photo (or a .jpg/.png file), or paste an https image link."); return true; }
    await setProductImageFromFileId(ctx, doc.file_id, true);
    return true;
  }
  if (aw === "admin_tst_import") {
    if ((doc.file_size ?? 0) > 2_000_000) { await ctx.reply("⚠️ That file is too large (max 2 MB)."); ctx.session.awaiting = "admin_tst_import"; return true; }
    const body = await downloadText(ctx, doc.file_id).catch(() => null);
    if (!body) { ctx.session.awaiting = "admin_tst_import"; await ctx.reply("❌ Couldn't download that file from Telegram. Try again."); return true; }
    try {
      const r = await importTestimonials(body, "bot-admin");
      await ctx.reply(`📥 Imported <b>${r.added}</b>${r.skipped ? `, skipped <b>${r.skipped}</b> (missing name/text/source)` : ""}. They are PENDING until you publish them.`, { parse_mode: "HTML" });
    } catch {
      await ctx.reply("⚠️ That file is not valid testimonials JSON. Export one first to see the expected shape.");
    }
    ctx.session.awaiting = null;
    await handleAdminCallback(ctx, "tst", ["1"]);
    return true;
  }
  if (aw === "admin_addkeys") {
    const variantId = ctx.session.admVariantId ?? "";
    if (!variantId) { await ctx.reply("That product expired — open it again and tap 🔑 Add stock keys."); return true; }
    // Stay armed whatever happens, so "split it and send again" actually works.
    ctx.session.awaiting = "admin_addkeys";
    if (isImage || !(/^text\//.test(mime) || /\.(txt|csv|tsv|list|keys)$/i.test(name) || mime === "application/octet-stream")) {
      await ctx.reply("📄 Stock must be a plain <b>.txt</b> (or .csv) file with one item per line — this file type can't be read.", { parse_mode: "HTML" });
      return true;
    }
    if ((doc.file_size ?? 0) > 2_000_000) { await ctx.reply("⚠️ That file is too large (max 2 MB). Split it and send the parts one after another."); return true; }
    try {
      await ctx.reply("📄 Reading your file…");
      const body = await downloadText(ctx, doc.file_id);
      if (body === null) { await ctx.reply("❌ Couldn't download that file from Telegram. Send it again."); return true; }
      if (/\u0000|\uFFFD/.test(body)) { await ctx.reply("❌ That file isn't plain text (it looks like a document or spreadsheet). Save it as a .txt and send again."); return true; }
      let lines = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      // A CSV header ("email,password", "key") is not a stock item.
      if (lines.length > 1 && /^(e-?mail|user(name)?|login|id|key|code|account)s?\s*[,;|:\t]/i.test(lines[0] ?? "")) lines = lines.slice(1);
      if (lines.length === 0) { await ctx.reply("❌ That file is empty."); return true; }
      if (lines.length > 5000) { await ctx.reply(`⚠️ ${lines.length} lines is too many at once — split into files of 5000 or fewer and send them one after another.`); return true; }
      await importStockLines(ctx, variantId, lines, name);
    } catch (e) {
      void logError("stockUpload", e, { variantId });
      await ctx.reply("❌ Couldn't read that file. Send a plain <b>.txt</b> with one item per line.", { parse_mode: "HTML" });
    }
    return true;
  }
  if (aw === "admin_broadcast" || aw === "admin_bc_photo") {
    if (isImage) { await ctx.reply("🖼 Please send the picture as a <b>photo</b> (not as a file) so it can go out with the broadcast.", { parse_mode: "HTML" }); ctx.session.awaiting = aw; return true; }
  }
  return false;
}

/** Store a Telegram photo file_id as the product image (from an admin photo upload). */
export async function setProductImageFromFileId(ctx: Ctx, fileId: string, isDocument = false): Promise<void> {
  const productId = ctx.session.admProductId ?? "";
  ctx.session.admProductId = undefined;
  ctx.session.awaiting = null;
  if (!productId) { await ctx.reply("No product selected. Open the product and tap 🖼 Set image again."); return; }
  if (isDocument) {
    // A file's id cannot be re-sent as a photo, so it is only usable once hosted.
    let hosted: string | null = null;
    try {
      const f = await ctx.api.getFile(fileId);
      if (f.file_path) hosted = await hostImageFromUrl(`https://api.telegram.org/file/bot${loadConfig().BOT_TOKEN}/${f.file_path}`, `product-${productId.slice(-6)}`);
    } catch { hosted = null; }
    if (!hosted) {
      ctx.session.awaiting = "admin_p_image";
      ctx.session.admProductId = productId;
      await ctx.reply("⚠️ Couldn't store that file as an image. Send it as a <b>photo</b> instead (tap 📎 → Photo), or paste an https image link.", { parse_mode: "HTML" });
      return;
    }
    await setProductImage(productId, hosted);
    await ctx.reply("🖼 Image updated — shows in the bot and the Mini App. ✅");
    return;
  }
  // Host the photo on our own /media so the Mini App (a web page) can show it
  // too; the Telegram file_id is the fallback the bot alone can still send.
  let stored: string | null = null;
  try {
    const f = await ctx.api.getFile(fileId);
    if (f.file_path) stored = await hostImageFromUrl(`https://api.telegram.org/file/bot${loadConfig().BOT_TOKEN}/${f.file_path}`, `product-${productId.slice(-6)}`);
  } catch { stored = null; }
  await setProductImage(productId, stored ?? fileId);
  await ctx.reply(stored
    ? "🖼 Image updated from your photo — shows in the bot and the Mini App. ✅"
    : "🖼 Image updated from your photo (bot only). To show it in the Mini App too, set PUBLIC_API_URL on the server, or paste an https image URL instead.");
}

/** DM every logged-in admin an approve/reject card for a manual payment. Returns count notified. */
export async function notifyAdminsForApproval(ctx: Ctx, orderId: string, method: string, reference: string): Promise<number> {
  // Paid-but-unverified: hold the order for a day so it is still there when an
  // admin taps Approve — or works the ticket — instead of the payment window
  // expiring it first. Only touches orders still awaiting payment.
  await holdOrderForReview(orderId);
  const ids = await getRedis().smembers(BOT_ADMIN_MEMBERS_KEY);
  if (ids.length === 0) return 0;
  const o = await getAdminOrder(orderId);
  // Already settled (auto-verified a moment ago, or approved by another admin):
  // an approve card now would only confuse — and a second approve is a no-op.
  if (o && !["PENDING_PAYMENT", "MANUAL_REVIEW"].includes(o.status)) return -1;

  const head = o
    ? `🧾 <b>${method} payment to review</b>\n📦 <b>${escapeHtml(orderItemLabel(o, 40))}</b>\nOrder <code>${o.orderNumber}</code> — due ${fmt(o.totalMinor, o.currency)}${o.walletUsedMinor > 0 ? ` (+ ${fmt(o.walletUsedMinor, o.currency)} from wallet)` : ""}\nBuyer: ${escapeHtml(o.userLabel)}`
    : `🧾 <b>${method} payment to review</b> (order ${orderId})`;
  // What the rail itself says, on the card — so the decision is not made on
  // the customer's reference alone.
  const ev = await orderPaymentEvidence(orderId).catch(() => null);
  const proof = !ev || ev.lines.length === 0 ? ""
    : `\n\n${ev.verdict === "paid" ? "✅ <b>Auto-check: the money is there.</b>" : ev.verdict === "unknown" ? "❓ <b>Auto-check could not run.</b>" : ev.verdict === "pending" ? "⏳ <b>Auto-check: visible, not final yet.</b>" : "🛑 <b>Auto-check: this payment has NOT arrived.</b>"}\n${ev.lines.join("\n")}`;
  const text = `${head}\nRef: <code>${escapeHtml(reference)}</code>${proof}`.slice(0, 3900);
  const markup = { inline_keyboard: [[
    sbtn("✅ Approve & deliver", cb("adm", "approve", orderId), "success"),
    sbtn("❌ Reject", cb("adm", "reject", orderId), "danger"),
  ]] };
  let sent = 0;
  for (const id of ids) {
    try { await ctx.api.sendMessage(Number(id), text, { parse_mode: "HTML", reply_markup: markup, link_preview_options: { is_disabled: true } }); sent++; } catch { /* skip */ }
  }
  return sent;
}
