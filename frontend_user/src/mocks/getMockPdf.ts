export async function getMockPdf() {
  // 네트워크 지연 시뮬레이션
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  try {
    const res = await fetch('/pdfs/mock-plan.pdf');
    
    if (!res.ok) {
      throw new Error(`Failed to fetch PDF: ${res.status} ${res.statusText}`);
    }
    
    const blob = await res.blob();
    return new File([blob], 'mock-plan.pdf', { type: 'application/pdf' });
  } catch (error) {
    console.error('Error loading mock PDF:', error);
    throw error;
  }
}