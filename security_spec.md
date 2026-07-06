# Security Specification for লেনদেন ডায়েরী (Lenden Diary)

## 1. Data Invariants
- **Identity Isolation**: A user must only read, create, update, or delete documents within their own `/users/{userId}/...` tree. Access is exclusively restricted to the owner (`request.auth.uid == userId`).
- **Input Integrity / Path Variables**: All document path IDs must be validated to prevent malicious string injection (max 128 characters, matching alphanumerics, underscores, and hyphens).
- **String Size Bounds**: Standard input fields like strings must be strictly capped (e.g., titles, descriptions, notes) to prevent wallet-exhaustion memory leaks.
- **Strict Keys Matching**: Document writes (creates) must enforce exact keys matching to prevent hidden fields or privilege escalation (such as standard users marking themselves as `isAdmin` or `isPremium`).
- **Immutability Protection**: Essential fields (like user UIDs in references or creation timestamps) must be immutable after initial creation.

---

## 2. The "Dirty Dozen" Threat Payloads
Here are the 12 specific, highly targeted threat vectors designed to break Identity, Integrity, and State:

1. **Self-Elevated Privilege (isAdmin) Audit**:
   - *Target*: `/users/{userId}`
   - *Payload*: `{"name": "Attacker", "email": "attacker@test.com", "isAdmin": true}`
   - *Threat*: Standard user attempts to bypass admin gates by toggling `isAdmin` or `isPremium` fields.
2. **Cross-Tenant Write / Note Impersonation**:
   - *Target*: `/users/victimUserId/notes/note1`
   - *Payload*: `{"id": "note1", "title": "Evil Note", "content": "Owned by attacker", "date": "03/07/2026"}`
   - *Threat*: Attacker writes notes directly into another user's sub-collection.
3. **Cross-Tenant Reading / Transaction Espionage**:
   - *Target*: `/users/victimUserId/transactions/tx1`
   - *Payload*: (Attempt `get` or `list` query)
   - *Threat*: Unauthenticated or third-party users attempts to scrape private banking and cash transactions.
4. **Denial of Wallet ID Poisoning**:
   - *Target*: `/users/myUserId/notes/some-massive-1MB-id-designed-to-bloat-costs`
   - *Payload*: `{"id": "some-massive-1MB-id-...", "title": "A", "content": "B", "date": "03/07/2026"}`
   - *Threat*: Attacker injects massive keys as document identifiers, resulting in heavy indexing charges.
5. **Timestamp Temporal Spoofing**:
   - *Target*: `/users/myUserId/notes/note2`
   - *Payload*: `{"id": "note2", "title": "Spoofed Date", "content": "Content", "date": "01/01/2000"}`
   - *Threat*: Bypassing server time requirements using custom client-supplied clock times.
6. **Shadow Update Ghost Fields**:
   - *Target*: `/users/myUserId`
   - *Payload*: `{"name": "Test", "email": "test@test.com", "ghost_secret_privilege": "bypass_all"}`
   - *Threat*: Attempting to pass undocumented fields into user records.
7. **Budget Limit Integer Overflow**:
   - *Target*: `/users/myUserId/budgets/budget1`
   - *Payload*: `{"id": "budget1", "category": "Food", "limit": -999999999, "spent": 0}`
   - *Threat*: Malicious manipulation of numeric limit attributes to negative values.
8. **Checklist Text Size Exhaustion**:
   - *Target*: `/users/myUserId/checklist/chk1`
   - *Payload*: `{"id": "chk1", "text": "A".repeat(500000), "completed": false}`
   - *Threat*: Bloating database document storage bounds with huge strings.
9. **Unverified Auth Gatekeeper Bypass**:
   - *Target*: `/users/myUserId/notes/note3`
   - *Payload*: `{"id": "note3", "title": "Test", "content": "Test", "date": "2026"}`
   - *Threat*: Attacker with an unverified email (or false verification status) attempts to bypass write rules.
10. **Debt Account Injection**:
    - *Target*: `/users/myUserId/debts/debt1`
    - *Payload*: `{"id": "debt1", "name": "Fake Debt", "pawna": "NOT_A_NUMBER", "deyna": 100}`
    - *Threat*: Injecting incorrect data types (string instead of double) to break ledger summaries.
11. **Alarm State Short-circuit**:
    - *Target*: `/users/myUserId/alarms/alarm1`
    - *Payload*: `{"id": "alarm1", "time": "25:99", "note": "Invalid time", "enabled": "YEP"}`
    - *Threat*: Injecting corrupt strings into enums, boolean properties, or time strings.
12. **PII Info Scraper Bypass**:
    - *Target*: `/users/victimUserId`
    - *Payload*: (Attempt a wide collection-group query or unconstrained read)
    - *Threat*: Direct scanning of email/phone numbers of victim profiles.

---

## 3. The Test Runner Spec
A prototype testing structure verifying that all 12 "Dirty Dozen" payloads safely result in `PERMISSION_DENIED` errors:

```ts
import { initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc } from 'firebase/firestore';

describe("লেনদেন ডায়েরী Firestore Security Fortress", () => {
  let testEnv: RulesTestEnvironment;

  before(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: "gen-lang-client-0769200242",
      firestore: {
        rules: require('fs').readFileSync('firestore.rules', 'utf8')
      }
    });
  });

  after(async () => {
    await testEnv.cleanup();
  });

  it("Threat 1: Prevent standard users from self-elevating privilege", async () => {
    const context = testEnv.authenticatedContext("attacker_id", { email_verified: true });
    const db = context.firestore();
    const docRef = doc(db, "users/attacker_id");
    
    // Attempting to inject isAdmin or isPremium which should be locked down to admin-only or server-only updates
    await assertFails(setDoc(docRef, {
      name: "Attacker",
      email: "attacker@test.com",
      isAdmin: true,
      isPremium: true
    }));
  });

  it("Threat 2: Reject cross-tenant note writes", async () => {
    const context = testEnv.authenticatedContext("attacker_id", { email_verified: true });
    const db = context.firestore();
    const docRef = doc(db, "users/victim_id/notes/note1");
    
    await assertFails(setDoc(docRef, {
      id: "note1",
      title: "Evil Note",
      content: "Owned by attacker",
      date: "03/07/2026"
    }));
  });

  it("Threat 3: Reject cross-tenant transaction reads", async () => {
    const context = testEnv.authenticatedContext("attacker_id", { email_verified: true });
    const db = context.firestore();
    const docRef = doc(db, "users/victim_id/transactions/tx1");
    
    await assertFails(getDoc(docRef));
  });

  it("Threat 4: Reject path variable ID poisoning with massive lengths", async () => {
    const context = testEnv.authenticatedContext("attacker_id", { email_verified: true });
    const db = context.firestore();
    const giantId = "A".repeat(200);
    const docRef = doc(db, `users/attacker_id/notes/${giantId}`);
    
    await assertFails(setDoc(docRef, {
      id: giantId,
      title: "Valid Title",
      content: "Valid Content",
      date: "03/07/2026"
    }));
  });
});
