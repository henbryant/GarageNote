import { Directory, File, Paths } from 'expo-file-system';
import { Image, Platform } from 'react-native';
import { createId } from '../../shared/utils/id';

const photoDirectory = () => new Directory(Paths.document, 'home-photos');
const managedName = /^home-[a-z0-9-]+(?:\.[a-z0-9]+)?$/i;
const imageDataUri = /^data:image\/[\w.+-]+;base64,/i;
const homePhotoExtension = /^(?:\.[a-z0-9]{1,10})?$/i;

export type HomePhotoBackup = { extension: string; base64: string };

export const getHomePhotoUri = (reference: string): string | undefined => {
  if (Platform.OS === 'web') return imageDataUri.test(reference) ? reference : undefined;
  if (managedName.test(reference)) return new File(photoDirectory(), reference).uri;
};

export const removeHomePhoto = (reference: string) => {
  if (Platform.OS === 'web' || !managedName.test(reference)) return;
  try {
    const file = new File(photoDirectory(), reference);
    if (file.exists) file.delete();
  } catch (error) {
    console.warn('Failed to remove a replaced home photo:', error);
  }
};

const writeHomePhoto = async (extension: string, write: (file: File) => Promise<void>) => {
  const directory = photoDirectory();
  directory.create({ intermediates: true, idempotent: true });
  const fileName = `home-${createId()}${extension}`;
  const destination = new File(directory, fileName);

  try {
    await write(destination);
    await Image.getSize(destination.uri);
  } catch (error) {
    removeHomePhoto(fileName);
    throw error;
  }
  return fileName;
};

export const saveHomePhoto = async (uri: string): Promise<string> => {
  if (Platform.OS === 'web') {
    if (!imageDataUri.test(uri)) throw new Error('Expected a selected image');
    await Image.getSize(uri);
    return uri;
  }

  const source = new File(uri);
  return writeHomePhoto(homePhotoExtension.test(source.extension) ? source.extension : '', (file) => source.copy(file));
};

export const readHomePhotoForBackup = async (reference: string): Promise<HomePhotoBackup | null> => {
  const uri = getHomePhotoUri(reference);
  if (!uri) return null;
  const file = new File(uri);
  if (!file.exists) return null;
  return { extension: file.extension, base64: await file.base64() };
};

export const restoreHomePhotoFromBackup = ({ extension, base64 }: HomePhotoBackup) =>
  writeHomePhoto(extension, (file) => file.write(base64, { encoding: 'base64' }));
