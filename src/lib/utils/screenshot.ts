export async function captureCanvas(): Promise<Blob | null> {
	const canvas = document.querySelector("canvas");
	if (!canvas) return null;

	return new Promise((resolve) => {
		canvas.toBlob((blob) => resolve(blob), "image/png", 1.0);
	});
}

export async function captureAndDownload() {
	const blob = await captureCanvas();
	if (!blob) return;

	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `worldpulse-${Date.now()}.png`;
	a.click();
	URL.revokeObjectURL(url);
}
