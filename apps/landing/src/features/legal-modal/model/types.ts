/**
 * Legal Modal Types
 */

export type LegalDocumentType = "terms" | "privacy";

export interface LegalContentProps {
  type: LegalDocumentType;
}
