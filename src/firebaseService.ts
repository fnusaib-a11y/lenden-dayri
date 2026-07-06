import { 
  collection, doc, setDoc, deleteDoc, updateDoc, getDoc, onSnapshot, query, QuerySnapshot, DocumentSnapshot, getDocFromServer
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { 
  UserProfile, Note, BankAccount, Transaction, 
  DebtorCreditor, Budget, Alarm, ChecklistItem, BuySellRecord,
  RentRecord, ElectricityBill, InventoryItem
} from './types';

// Connection validator on app boot
export async function testFirestoreConnection() {
  try {
    // Attempting non-blocking check to test connection
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Firestore Connection validated successfully!");
  } catch (err) {
    if (err instanceof Error && err.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network status.");
    }
  }
}

// 1. User Profile Operations
export async function getOrCreateUserProfile(userId: string, defaultName: string): Promise<UserProfile> {
  const docPath = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    } else {
      const initialProfile: UserProfile = {
        name: defaultName,
        phone: '০১৭১২৩৪৫৬৭৮',
        businessName: 'হিসাব খাতা এন্টারপ্রাইজ',
        email: '',
        imageUrl: '',
        pinCode: '১২৩৪',
        isPremium: true,
        language: 'BN',
        darkMode: false
      };
      
      await setDoc(docRef, initialProfile);
      return initialProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function saveUserProfile(userId: string, profile: UserProfile): Promise<void> {
  const docPath = `users/${userId}`;
  try {
    const docRef = doc(db, 'users', userId);
    await setDoc(docRef, profile, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

// 2. Notebook Memo Operations
export async function addNoteDoc(userId: string, note: Note): Promise<void> {
  const docPath = `users/${userId}/notes/${note.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'notes', note.id), note);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteNoteDoc(userId: string, noteId: string): Promise<void> {
  const docPath = `users/${userId}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function updateNoteDoc(userId: string, note: Note): Promise<void> {
  const docPath = `users/${userId}/notes/${note.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'notes', note.id), note, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

// 3. Transactions Ledger Operations
export async function addTransactionDoc(userId: string, tx: Transaction): Promise<void> {
  const docPath = `users/${userId}/transactions/${tx.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'transactions', tx.id), tx);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteTransactionDoc(userId: string, txId: string): Promise<void> {
  const docPath = `users/${userId}/transactions/${txId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'transactions', txId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 4. Savings Accounts Operations
export async function addAccountDoc(userId: string, acc: BankAccount): Promise<void> {
  const docPath = `users/${userId}/accounts/${acc.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'accounts', acc.id), acc);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteAccountDoc(userId: string, accId: string): Promise<void> {
  const docPath = `users/${userId}/accounts/${accId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'accounts', accId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 5. Deyna Pawna Debts Operations
export async function addDebtorDoc(userId: string, debtor: DebtorCreditor): Promise<void> {
  const docPath = `users/${userId}/debts/${debtor.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'debts', debtor.id), debtor);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteDebtorDoc(userId: string, debtorId: string): Promise<void> {
  const docPath = `users/${userId}/debts/${debtorId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'debts', debtorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function updateDebtorDoc(userId: string, debtor: DebtorCreditor): Promise<void> {
  const docPath = `users/${userId}/debts/${debtor.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'debts', debtor.id), debtor, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

// 6. Budgets Operations
export async function addBudgetDoc(userId: string, budget: Budget): Promise<void> {
  const docPath = `users/${userId}/budgets/${budget.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'budgets', budget.id), budget);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateBudgetLimitDoc(userId: string, budgetId: string, limit: number): Promise<void> {
  const docPath = `users/${userId}/budgets/${budgetId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'budgets', budgetId), { limit });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteBudgetDoc(userId: string, budgetId: string): Promise<void> {
  const docPath = `users/${userId}/budgets/${budgetId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'budgets', budgetId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 7. Alarms Operations
export async function addAlarmDoc(userId: string, alarm: Alarm): Promise<void> {
  const docPath = `users/${userId}/alarms/${alarm.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'alarms', alarm.id), alarm);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateAlarmDoc(userId: string, alarmId: string, enabled: boolean): Promise<void> {
  const docPath = `users/${userId}/alarms/${alarmId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'alarms', alarmId), { enabled });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteAlarmDoc(userId: string, alarmId: string): Promise<void> {
  const docPath = `users/${userId}/alarms/${alarmId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'alarms', alarmId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 8. Checklist Operations
export async function addChecklistDoc(userId: string, item: ChecklistItem): Promise<void> {
  const docPath = `users/${userId}/checklist/${item.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'checklist', item.id), item);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateChecklistDoc(userId: string, itemId: string, completed: boolean): Promise<void> {
  const docPath = `users/${userId}/checklist/${itemId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'checklist', itemId), { completed });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteChecklistDoc(userId: string, itemId: string): Promise<void> {
  const docPath = `users/${userId}/checklist/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'checklist', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 9. Rent Payment Operations
export async function addRentPaymentDoc(userId: string, rent: RentRecord): Promise<void> {
  const docPath = `users/${userId}/rent_payments/${rent.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'rent_payments', rent.id), rent);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteRentPaymentDoc(userId: string, rentId: string): Promise<void> {
  const docPath = `users/${userId}/rent_payments/${rentId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'rent_payments', rentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 10. Utility / Electricity Bill Operations
export async function addUtilityBillDoc(userId: string, bill: ElectricityBill): Promise<void> {
  const docPath = `users/${userId}/utility_bills/${bill.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'utility_bills', bill.id), bill);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteUtilityBillDoc(userId: string, billId: string): Promise<void> {
  const docPath = `users/${userId}/utility_bills/${billId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'utility_bills', billId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 11. Inventory Stock Operations
export async function addInventoryStockDoc(userId: string, stock: InventoryItem): Promise<void> {
  const docPath = `users/${userId}/inventory_stocks/${stock.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'inventory_stocks', stock.id), stock);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteInventoryStockDoc(userId: string, stockId: string): Promise<void> {
  const docPath = `users/${userId}/inventory_stocks/${stockId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'inventory_stocks', stockId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// 12. Buy/Sell Record Operations
export async function addBuySellRecordDoc(userId: string, record: BuySellRecord): Promise<void> {
  const docPath = `users/${userId}/buy_sell_records/${record.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'buy_sell_records', record.id), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteBuySellRecordDoc(userId: string, recordId: string): Promise<void> {
  const docPath = `users/${userId}/buy_sell_records/${recordId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'buy_sell_records', recordId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

// Global Snapshot Listeners setup
export function subscribeToCollection<T>(
  userId: string,
  collectionName: string,
  onData: (data: T[]) => void,
  onError: (err: Error) => void
) {
  if (!userId) {
    console.warn("Attempted to subscribe without a valid userId");
    return () => {};
  }
  const path = `users/${userId}/${collectionName}`;
  const ref = collection(db, 'users', userId, collectionName);
  const q = query(ref);

  return onSnapshot(
    q,
    (snapshot: QuerySnapshot) => {
      const items: any[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...docSnap.data() });
      });
      onData(items);
    },
    (error) => {
      onError(new Error(`Failed to listen to ${path}: ${error.message}`));
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// Subscribe Single Profile document
export function subscribeToProfile(
  userId: string,
  onData: (data: UserProfile) => void,
  onError: (err: Error) => void
) {
  const path = `users/${userId}`;
  const ref = doc(db, 'users', userId);

  return onSnapshot(
    ref,
    (docSnap: DocumentSnapshot) => {
      if (docSnap.exists()) {
        onData(docSnap.data() as UserProfile);
      }
    },
    (error) => {
      onError(new Error(`Failed to listen to profile at ${path}: ${error.message}`));
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}
