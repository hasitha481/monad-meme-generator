export async function uploadToIPFS(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  try {
    // Using Pinata as IPFS provider
    const response = await fetch('/api/upload-ipfs', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    return data.hash;
  } catch (error) {
    console.error('IPFS upload failed:', error);
    throw error;
  }
}