import { Design, Folder } from './types.tsx';

export class FileManager {
    static filterDesignsByFolder(designs: Design[], folder?: string): Design[] {
        if (!folder) {
            return designs.filter(d => !d.folder);
        } else {
            return designs.filter(d => d.folder && d.folder === folder);
        }
    }
    static filterFoldersByFolder(folders: Folder[], folder?: string): Folder[] {
        const sortedArray = folders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        if (!folder) {
            return sortedArray.filter(f => !f.folder);
        } else {
            return sortedArray.filter(f => f.folder && f.folder === folder);
        }
    }

    static returnPathForFolder(folders: Folder[], folder: Folder): Folder[] {
        //for a given folder and an array of all of the folders, returns the path for that folder as an array of folders
        let path: Folder[] = [];
        let currentFolder = folder;
        while (currentFolder.folder) {
            path.unshift(currentFolder);
            currentFolder = folders.find(f => f._id === currentFolder.folder)!;
        }
        return path;
    }
}
