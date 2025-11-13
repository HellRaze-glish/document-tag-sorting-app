import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Icon from '@/components/ui/icon';
import type { Tag, Document } from './SearchConfigurator';

interface UploadDialogsProps {
  uploadDialogOpen: boolean;
  editDialogOpen: boolean;
  selectedFileTags: string[];
  editingDocument: Document | null;
  tags: Tag[];
  getFileIcon: (type: string) => string;
  onUploadDialogChange: (open: boolean) => void;
  onEditDialogChange: (open: boolean) => void;
  onToggleFileTag: (tagId: string) => void;
  onConfirmUpload: () => void;
  onConfirmEdit: () => void;
  onCancelUpload: () => void;
  onCancelEdit: () => void;
}

export const UploadDialogs = ({
  uploadDialogOpen,
  editDialogOpen,
  selectedFileTags,
  editingDocument,
  tags,
  getFileIcon,
  onUploadDialogChange,
  onEditDialogChange,
  onToggleFileTag,
  onConfirmUpload,
  onConfirmEdit,
  onCancelUpload,
  onCancelEdit,
}: UploadDialogsProps) => {
  const pendingDocString = typeof window !== 'undefined' ? localStorage.getItem('pendingDocument') : null;
  const pendingDoc = pendingDocString ? JSON.parse(pendingDocString) as Document : null;

  return (
    <>
      <Dialog open={uploadDialogOpen} onOpenChange={onUploadDialogChange}>
        <DialogContent className="bg-card max-w-2xl">
          <DialogHeader>
            <DialogTitle>Загрузка документа</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Файл готов к загрузке</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Icon name="FileCheck" size={20} className="text-primary" />
                </div>
                <div>
                  <p className="font-medium">{pendingDoc?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {pendingDoc?.type} • {pendingDoc?.size}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">Выберите теги для документа</Label>
                {selectedFileTags.length > 0 && (
                  <span className="text-sm text-muted-foreground">Выбрано: {selectedFileTags.length}</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">Система автоматически распознала теги в названии файла</p>
              <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {tags.map(tag => (
                  <div
                    key={tag.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer ${
                      selectedFileTags.includes(tag.id)
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => onToggleFileTag(tag.id)}
                  >
                    <Checkbox
                      checked={selectedFileTags.includes(tag.id)}
                      onCheckedChange={() => onToggleFileTag(tag.id)}
                    />
                    <span
                      className="px-2 py-1 rounded text-sm font-medium"
                      style={{ backgroundColor: tag.color, color: '#1A1F2C' }}
                    >
                      {tag.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={onCancelUpload}>
                Отмена
              </Button>
              <Button className="flex-1" onClick={onConfirmUpload}>
                <Icon name="Check" size={18} className="mr-2" />
                Загрузить документ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={onEditDialogChange}>
        <DialogContent className="bg-card max-w-2xl">
          <DialogHeader>
            <DialogTitle>Редактирование тегов документа</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div className="p-4 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Icon name={editingDocument ? getFileIcon(editingDocument.type) : 'File'} size={20} className="text-primary" />
                </div>
                <div>
                  <p className="font-medium">{editingDocument?.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {editingDocument?.type} • {editingDocument?.size}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base">Выберите теги для документа</Label>
                {selectedFileTags.length > 0 && (
                  <span className="text-sm text-muted-foreground">Выбрано: {selectedFileTags.length}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                {tags.map(tag => (
                  <div
                    key={tag.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer ${
                      selectedFileTags.includes(tag.id)
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => onToggleFileTag(tag.id)}
                  >
                    <Checkbox
                      checked={selectedFileTags.includes(tag.id)}
                      onCheckedChange={() => onToggleFileTag(tag.id)}
                    />
                    <span
                      className="px-2 py-1 rounded text-sm font-medium"
                      style={{ backgroundColor: tag.color, color: '#1A1F2C' }}
                    >
                      {tag.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={onCancelEdit}>
                Отмена
              </Button>
              <Button className="flex-1" onClick={onConfirmEdit}>
                <Icon name="Check" size={18} className="mr-2" />
                Сохранить изменения
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
