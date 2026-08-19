import JSZip from 'jszip';
import { PYTHON_PROJECT_FILES } from '../data/pythonCode';

export async function downloadProjectZip(): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder("Student_Management_System");

  for (const file of PYTHON_PROJECT_FILES) {
    folder?.file(file.name, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Student_Management_System_Python.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
