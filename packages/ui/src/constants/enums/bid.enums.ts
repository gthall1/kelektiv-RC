// BID STATUS
// System-driven: draft → in_audit (new SP on any listing, routed by submitBid)
//                short_listed → rejected (when another bid is awarded)
// SP-driven:     draft → submitted, * → retracted (any non-terminal)
//                re_solicited → submitted (SP completes missing pricing)
// HO-driven:     submitted → under_review, * → short_listed / dismissed
//                re_solicited reminder (resends email, no status change)
// Admin-driven:  in_audit → submitted (approve), → removed (reject)
//                cascade: [submitted, under_review, short_listed] → re_solicited (via reSolicit action)

export const BidStatus = {
  DRAFT:        'draft',
  IN_AUDIT:     'in_audit',        // held for admin review (new SP on any listing)
  SUBMITTED:    'submitted',
  UNDER_REVIEW: 'under_review',
  RE_SOLICITED: 're_solicited',    // scope changed; SP must price new line items before re-submitting
  SHORT_LISTED: 'short_listed',
  DISMISSED:    'dismissed',
  AWARDED:      'awarded',
  REJECTED:     'rejected',
  RETRACTED:    'retracted',       // SP voluntarily withdrew (terminal; counts as used for one-bid invariant)
  REMOVED:      'removed',
} as const;
export type BidStatus = (typeof BidStatus)[keyof typeof BidStatus];


// MODERATION STATUS — orthogonal to BidStatus
// Only 'removed' affects BidStatus (sets to terminal 'removed')

export const ModerationStatus = {
  NONE:       'none',
  FLAGGED:    'flagged',
  UNDER_HOLD: 'under_hold',
  APPROVED:   'approved',
  REMOVED:    'removed',
} as const;
export type ModerationStatus = (typeof ModerationStatus)[keyof typeof ModerationStatus];

// NOTE: PricingCommitment (estimate | quote) is reused from sow.enums.ts — not redefined here.
