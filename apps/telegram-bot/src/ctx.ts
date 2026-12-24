import type { User } from "@gis/database";
import type { Context, SessionFlavor } from "grammy";

export interface SessionData {
  /** What the next free-text message means (Bot UX doc: conversations). */
  awaiting?:
    | "admin_order_search"
    | "maint_msg"
    | "admin_upi_auto_cap"
    | "admin_bp_value"
    | "admin_p_bulk"
    | "admin_p_restock_qty"
    | "search"
    | "ticket"
    | "ticket_reply"
    | "otp_secret"
    | "admin_ticket_reply"
    | "devtopup"
    | "admin_passcode"
    | "admin_broadcast"
    | "admin_bc_photo"
    | "admin_txnid"
    | "admin_flashsale"
    | "admin_addkeys"
    | "binance_txnid"
    | "admin_p_name"
    | "admin_p_desc"
    | "admin_p_priceinr"
    | "admin_p_priceusd"
    | "admin_newcat"
    | "admin_p_image"
    | "admin_p_editname"
    | "admin_p_editdesc"
    | "admin_p_guide"
    | "admin_sup_search"
    | "admin_chan_add"
    | "admin_site"
    | "admin_p_site"
    | "admin_p_icon"
    | "admin_ui_label"
    | "admin_feed_emoji"
    | "admin_mail_gmail"
    | "admin_mail_smtp"
    | "admin_mail_resend" | "admin_mail_direct" | "admin_rs_reject" | "admin_product_input" | "item_input"
    | "admin_mail_test"
    | "admin_google_keys"
    | "admin_p_webimg"
    | "admin_p_howto"
    | "admin_p_terms"
    | "admin_def_howto"
    | "admin_def_terms"
    | "admin_p_btntext"
    | "admin_api_name"
    | "admin_wallet_adj"
    | "admin_price_user"
    | "admin_price_amount"
    | "admin_pin"
    | "admin_pubprice_usd"
    | "admin_pubprice_inr"
    | "admin_cat_new"
    | "admin_cat_emoji"
    | "admin_cat_rename"
    | "admin_cat_search"
    | "admin_catlist_search"
    | "admin_apikey_search"
    | "admin_margin_floor"
    | "admin_qual_threshold"
    | "admin_recov_minutes"
    | "admin_variant_cost"
    | "admin_totp_code"
    | "admin_totp_confirm"
    | "admin_totp_disable"
    | "admin_manual_key"
    | "admin_btn_label"
    | "admin_newpass"
    | "admin_ref_first"
    | "admin_ref_repeat"
    | "admin_bnpl"
    | "admin_emoji_capture"
    | "admin_emoji_fix"
    | "admin_emoji_name"
    | "wallet_free_txn"
    | "reseller_price"
    | "reseller_price_search"
    | "api_webhook_url"
    | "upi_ref"
    | "buy_qty"
    | "coupon_code"
    | "support_chat"
    | "admin_dm_reply"
    | "admin_web_email"
    | "admin_web_pass"
    | "admin_delivery_note"
    | "admin_binance_key"
    | "admin_binance_secret"
    | "admin_sup_name"
    | "admin_sup_url"
    | "admin_sup_key"
    | "admin_sup_markup"
    | "admin_user_lookup"
    | "admin_user_addbal"
    | "admin_user_deductbal"
    | "admin_prod_search"
    | "admin_flash_headline"
    | "sale_title"
    | "sale_body"
    | "sale_btntext"
    | "sale_timer"
    | "sale_url"
    | "review_comment"
    | "keys_search"
    | "admin_rev_reply"
    | "admin_tst_search"
    | "admin_tst_name"
    | "admin_tst_body"
    | "admin_tst_rating"
    | "admin_tst_product"
    | "admin_tst_source"
    | "admin_tst_order"
    | "admin_tst_editbody"
    | "admin_tst_import"
    | "replace_reason"
    | "replace_proof"
    | "admin_reject_note"
    | "admin_p_reuse"
    | "admin_p_reuseqty"
    | "admin_p_manqty"
    | "admin_p_warrantydays"
    | "admin_variant_validity"
    | "wallet_inr_amount"
    | "wallet_inr_utr"
    | "wallet_crypto_amount"
    | "admin_np_key"
    | "admin_np_ipn"
    | "admin_upi_max"
    | "admin_binance_link"
    | "admin_tm_seed"
    | "admin_tm_payout"
    | "admin_renew_days"
    | "admin_renew_pct"
    | "admin_combo_pct"
    | "admin_combo_min"
    | "admin_risk_cap"
    | "admin_risk_hours"
    | "admin_risk_orders"
    | "admin_always_set"
    | "admin_refmile_add"
    | "admin_ref_months"
    | "admin_emoji_bulk"
    | "admin_emoji_pack"
    | "admin_agent_add"
    | "admin_faq_q"
    | "admin_faq_a"
    | "wallet_gift_amount"
    | "gift_code"
    | "track_order"
    | "admin_bnpl_user"
    | "admin_bnpl_add"
    | "admin_bnpl_deduct"
    | "admin_bnpl_settle"
    | "admin_sup_docs"
    | "admin_fup_text"
    | "admin_fup_delay"
    | "admin_fup_btn"
    | "admin_loy_tiers"
    | "admin_gift_user"
    | "admin_gift_title"
    | "admin_gift_detail"
    | "admin_spn_targets"
    | "admin_spn_days"
    | "admin_spn_min"
    | "admin_spn_max"
    | "admin_spn_day"
    | "admin_autop_hours"
    | "admin_fx_rate"
    | "admin_fx_surcharge"
    | "admin_tool_adjust"
    | "admin_tool_key"
    | "admin_tool_risk"
    | "admin_tr_key"
    | "admin_tr_url"
    | null;
  /** Last search query, so pagination callbacks stay under 64 bytes. */
  lastSearch?: string;
  /** Admin-panel working context for multi-step flows. */
  admOrderId?: string;
  admProductId?: string;
  admVariantId?: string;
  /** file_id of a photo attached to the broadcast being composed. */
  bcPhoto?: string;
  /** Which BharatPe credential is being entered. */
  bpField?: string;
  /** Payment QR message, so it can be cleared once the payment is submitted. */
  upiQrMsgId?: number;
  /** Messages of the live payment conversation — see flow.ts ("one in, one out"). */
  flowMsgIds?: number[];
  /** The payment card of that conversation; kept until the flow ends. */
  flowCardId?: number;
  /** One-shot banner shown at the top of the next admin view. */
  admFlash?: string;
  /** Bulk supplier-product picker state. */
  supSelected?: string[];
  supPage?: number;
  /** Name filter in a supplier's product list. */
  supSearch?: string;
  /** Which list the admin is adding a chat to (must-join / order feed). */
  chanKind?: "mustJoin" | "orderFeed";
  /** 🎨 Feed emoji: which slot the admin is setting. */
  feedSlot?: string;
  supFilter?: "all" | "visible" | "hidden" | "deleted" | "new";
  /** "quick" = tapping a row publishes/hides it instantly; "select" = tapping ticks it. */
  supMode?: "select" | "quick";
  /** One-shot banner shown at the top of the picker after an action. */
  supFlash?: string;
  /** Pending bulk action awaiting confirmation, e.g. "delete". */
  supConfirm?: string;
  /** Bulk categoriser state. */
  catTarget?: string;
  catSelected?: string[];
  catPage?: number;
  catFilter?: string;
  catSearch?: string;
  /** Category LISTS (Categories, Shop layout, product category picker): page + search. */
  catListPage?: number;
  catListSearch?: string;
  catListFor?: "cats" | "shop";
  /** Supplier being configured from its docs. */
  supTarget?: string;
  /** Failed payment-verify attempts, so the paste state cannot stick forever. */
  payRetries?: number;
  /** INR wallet top-up being requested (minor units). */
  inrTopupMinor?: number;
  /** When the UPI top-up was opened (ms) — a bank credit older than this isn't theirs. */
  inrTopupAt?: number;
  /** Crypto wallet deposit being requested (minor units, user currency). */
  cryptoTopupMinor?: number;
  /** NOWPayments API key held between the two admin prompts. */
  npKeyTmp?: string;
  /** Terminal chain whose payout address is being entered. */
  tmChain?: string;
  /** The current home card, replaced (not stacked) on the next /start or /menu. */
  menuMsgId?: number;
  /** The "join to continue" card currently shown, replaced rather than stacked. */
  fjMsgId?: number;
  /** FAQ question held between the two admin prompts. */
  faqQTmp?: string;
  /** Ticket text held while the FAQ hint is shown; set once the hint was offered. */
  ticketDraft?: string;
  ticketFaqShown?: boolean;
  /** Pending price-change announcement offered to the admin. */
  priceAlert?: { productId: string; oldMinor: number; newMinor: number; currency: string };
  /** Auto-translate provider being configured. */
  trProvider?: string;
  trKey?: string;
  /** Admin review-list filter. */
  revFilter?: "pending" | "approved" | "rejected" | "all";
  revTarget?: string;
  tstFilter?: "DRAFT" | "PENDING" | "PUBLISHED" | "ARCHIVED" | "ALL";
  tstSearch?: string;
  tstTarget?: string;
  toolPct?: number;
  promoProduct?: string;
  promoStyle?: string;
  giftUser?: string;
  giftTitle?: string;
  tstDraft?: { customerName?: string; body?: string; rating?: number; productName?: string | null };
  /** Review awaiting an optional written comment. */
  reviewId?: string;
  /** Order item the customer is raising a replacement claim on. */
  replaceItemId?: string;
  /** Reason text captured before the screenshot step. */
  replaceReason?: string;
  /** Order whose units the customer is picking from. */
  replaceOrderId?: string;
  /** Units ticked in the replacement picker (order item ids). */
  replaceSelected?: string[];
  /** Page of the unit picker. */
  replacePage?: number;
  /** The set submitted for a batch claim. */
  replaceBatch?: string[];
  /**
   * A pasted TOTP secret for the OTP tool. Session-only and wiped by 🗑 Clear —
   * deliberately never written to the database, a log, or a URL.
   */
  otpSecret?: string;
  otpReveal?: boolean;
  /** True when the replacement form is raising a support ticket instead of a claim. */
  replaceViaTicket?: boolean;
  /** Ticket the customer is replying to, or the admin is answering. */
  ticketId?: string;
  /** Replacement request the admin is rejecting (awaiting a note). */
  admReplaceId?: string;
  /** Customer Binance order awaiting a transaction ID. */
  binanceOrderId?: string;
  /** In-progress product being created via the admin wizard. */
  admDraft?: {
    name?: string;
    nameHtml?: string;
    description?: string;
    descriptionHtml?: string;
    type?: string;
    categoryId?: string;
    priceInrMinor?: number;
  };
  /** Name for an API key being created via the bot admin. */
  admApiName?: string;
  /** Admin API-keys list: page and search. */
  apiKeyPage?: number;
  apiKeySearch?: string;
  /** Custom-pricing wizard state. */
  priceProductId?: string;
  /** Reseller "My Selling Price" list: page and search being viewed. */
  rpPage?: number;
  rpSearch?: string;
  priceUserId?: string;
  priceUserLabel?: string;
  priceAmountMinor?: number;
  /** Channel picked for a custom price, held while the admin chooses how long it stands. */
  priceChannel?: string;
  pubUsdMinor?: number;
  admManualItemId?: string;
  bcBody?: string;
  bcBtnText?: string;
  bcBtnUrl?: string;
  saleDraft?: { title?: string; body?: string; btnText?: string; btnStyle?: string; btnUrl?: string; endsHours?: number; photo?: string };
  btnKey?: string;
  pendEmojiId?: string;
  /** 🎯 Fix icons: index into BOT_UI_GLYPHS being replaced. */
  emojiFixIdx?: number;
  pendEmojiGlyph?: string;
  dmTarget?: string;
  webAdminEmail?: string;
  binanceKeyTmp?: string;
  supDraft?: { name?: string; url?: string; key?: string };
  userTarget?: string;
  prodSearch?: string;
  /** Pending UPI order awaiting a UTR reference. */
  upiOrderId?: string;
  /** Variant the user is buying; awaiting quantity. */
  buyVariantId?: string;
  buyProductId?: string;
  buyMaxQty?: number;
  /**
   * Stock lines a live customer order still holds, waiting on the admin's
   * Allow/Reject. ENCRYPTED with the master key: the session lives in Redis and
   * these lines are license keys and account passwords, which never sit
   * anywhere in the clear.
   */
  pendingStock?: { variantId: string; enc: string; count: number };
  /** True on the update where the user was just created. */
  isNewUser?: boolean;
  /** Version of the quick bar (reply keyboard) this chat already has. */
  quickBarV?: number;
  /** The website the quick bar was sent with — a change re-sends the bar. */
  quickBarSite?: string;
  /** The message that carries the quick bar, and when it was last sent. */
  /** Reseller application being rejected (waiting for the reason). */
  /** 📧 Order item the customer is sending their email/ID for. */
  inputItemId?: string;
  rsRejectId?: string;
  quickBarMsgId?: number;
  quickBarAt?: number;
}

export type BotUser = User & { roleNames: string[] };

export type Ctx = Context &
  SessionFlavor<SessionData> & {
    /** Resolved DB user — attached by middleware for private chats. */
    user: BotUser;
  };
