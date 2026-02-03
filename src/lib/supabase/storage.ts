import { createClient as createSupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Storage bucket names
export const STORAGE_BUCKETS = {
  WORKOUT_EXPORTS: 'workout-exports',
} as const

// Create admin client for storage operations
function getStorageClient() {
  return createSupabaseClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: Buffer | Blob,
  contentType?: string
): Promise<{ path: string } | { error: string }> {
  const supabase = getStorageClient()
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      contentType,
      upsert: true,
    })
  
  if (error) {
    console.error('Storage upload error:', error)
    return { error: error.message }
  }
  
  return { path: data.path }
}

/**
 * Generate a signed URL for downloading a file
 * @param bucket The storage bucket name
 * @param path The file path within the bucket
 * @param expiresIn Expiry time in seconds (default: 1 hour)
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn = 3600
): Promise<{ url: string } | { error: string }> {
  const supabase = getStorageClient()
  
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn)
  
  if (error) {
    console.error('Signed URL generation error:', error)
    return { error: error.message }
  }
  
  return { url: data.signedUrl }
}

/**
 * Delete a file from storage
 */
export async function deleteFile(
  bucket: string,
  path: string
): Promise<{ success: boolean } | { error: string }> {
  const supabase = getStorageClient()
  
  const { error } = await supabase.storage
    .from(bucket)
    .remove([path])
  
  if (error) {
    console.error('Storage delete error:', error)
    return { error: error.message }
  }
  
  return { success: true }
}

/**
 * Create a storage bucket if it doesn't exist
 */
export async function ensureBucket(bucket: string, isPublic = false): Promise<boolean> {
  const supabase = getStorageClient()
  
  // Check if bucket exists
  const { data: buckets } = await supabase.storage.listBuckets()
  const exists = buckets?.some(b => b.name === bucket)
  
  if (!exists) {
    const { error } = await supabase.storage.createBucket(bucket, {
      public: isPublic,
    })
    
    if (error && !error.message.includes('already exists')) {
      console.error('Bucket creation error:', error)
      return false
    }
  }
  
  return true
}
