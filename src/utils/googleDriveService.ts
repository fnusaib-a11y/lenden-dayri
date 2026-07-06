import { 
  UserProfile, Note, BankAccount, Transaction, 
  DebtorCreditor, Budget, Alarm, ChecklistItem, BuySellRecord 
} from '../types';

export interface HisebiBackupData {
  profile: UserProfile;
  notes: Note[];
  banks: BankAccount[];
  transactions: Transaction[];
  debtors: DebtorCreditor[];
  budgets: Budget[];
  alarms: Alarm[];
  checklist: ChecklistItem[];
  buySellRecords: BuySellRecord[];
  backupTimestamp: string;
}

/**
 * Searches for an existing "hisebi_khata_backup.json" file in the user's Google Drive.
 * Returns the file ID if found, or null otherwise.
 */
export async function findBackupFile(accessToken: string): Promise<string | null> {
  try {
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      "name = 'hisebi_khata_backup.json' and trashed = false"
    )}&spaces=drive`;
    
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      console.error('Failed to search Google Drive:', response.statusText);
      return null;
    }

    const data = await response.json();
    if (data.files && data.files.length > 0) {
      return data.files[0].id;
    }
  } catch (error) {
    console.error('Error finding backup file on Google Drive:', error);
  }
  return null;
}

/**
 * Uploads (creates or updates) the Hisebi Khata data backup file in Google Drive.
 */
export async function uploadBackupToDrive(
  accessToken: string,
  backupData: HisebiBackupData
): Promise<boolean> {
  try {
    let fileId = await findBackupFile(accessToken);

    if (!fileId) {
      // Create new file metadata first
      const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'hisebi_khata_backup.json',
          mimeType: 'application/json',
        }),
      });

      if (!createResponse.ok) {
        console.error('Failed to create file metadata in Google Drive:', createResponse.statusText);
        return false;
      }

      const fileMetadata = await createResponse.json();
      fileId = fileMetadata.id;
    }

    if (!fileId) return false;

    // Upload content/media to Google Drive using PATCH request (robust & standard)
    const contentResponse = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backupData),
      }
    );

    if (contentResponse.ok) {
      console.log('Successfully backed up Hisebi Khata data to Google Drive.');
      return true;
    } else {
      console.error('Failed uploading data media to Google Drive:', contentResponse.statusText);
      return false;
    }
  } catch (error) {
    console.error('Error during Google Drive backup upload:', error);
    return false;
  }
}

/**
 * Downloads and restores the latest Hisebi Khata backup file from Google Drive.
 */
export async function fetchBackupFromDrive(accessToken: string): Promise<HisebiBackupData | null> {
  try {
    const fileId = await findBackupFile(accessToken);
    if (!fileId) {
      console.log('No existing backup file found on Google Drive.');
      return null;
    }

    const downloadResponse = await fetch(
      `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (downloadResponse.ok) {
      const data = await downloadResponse.json();
      return data as HisebiBackupData;
    } else {
      console.error('Failed downloading backup media from Google Drive:', downloadResponse.statusText);
    }
  } catch (error) {
    console.error('Error fetching backup from Google Drive:', error);
  }
  return null;
}
