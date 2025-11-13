import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Icon from '@/components/ui/icon';
import type { Tag, Document } from './SearchConfigurator';

interface DocumentLibraryProps {
  documents: Document[];
  tags: Tag[];
  selectedTags: string[];
  fileInputRef: React.RefObject<HTMLInputElement>;
  onToggleTag: (tagId: string) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onEditDocument: (doc: Document) => void;
  onDeleteDocument: (docId: string) => void;
  onDownloadDocument: (doc: Document) => void;
  getFileIcon: (type: string) => string;
}

export const DocumentLibrary = ({
  documents,
  tags,
  selectedTags,
  fileInputRef,
  onToggleTag,
  onFileUpload,
  onEditDocument,
  onDeleteDocument,
  onDownloadDocument,
  getFileIcon,
}: DocumentLibraryProps) => {
  return (
    <Card className="p-6 bg-card animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">Библиотека документов</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {selectedTags.length > 0 ? (
              <>Найдено {documents.length} документов по фильтрам</>
            ) : (
              <>Показано всего {documents.length} документов</>
            )}
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={() => fileInputRef.current?.click()}>
          <Icon name="Upload" size={18} />
          Загрузить документ
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
          onChange={onFileUpload}
        />
      </div>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4 p-3 bg-muted/30 rounded-lg animate-scale-in">
          <span className="text-sm text-muted-foreground">Активные фильтры:</span>
          {selectedTags.map(tagId => {
            const tag = tags.find(t => t.id === tagId);
            return tag ? (
              <Badge
                key={tagId}
                style={{ backgroundColor: tag.color, color: '#1A1F2C' }}
                className="gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => onToggleTag(tagId)}
              >
                {tag.name}
                <Icon name="X" size={14} />
              </Badge>
            ) : null;
          })}
        </div>
      )}

      <div className="grid gap-4">
        {documents.map((doc, index) => (
          <Card
            key={doc.id}
            className="p-4 bg-muted/20 hover:bg-muted/40 transition-all cursor-pointer animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                <Icon name={getFileIcon(doc.type)} size={24} className="text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-foreground">{doc.name}</h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Icon name="Calendar" size={14} />
                    {new Date(doc.date).toLocaleDateString('ru-RU')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon name="HardDrive" size={14} />
                    {doc.size}
                  </span>
                  <span className="flex items-center gap-1">
                    <Icon name="FileType" size={14} />
                    {doc.type}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 max-w-xs">
                {doc.tags.map(tagId => {
                  const tag = tags.find(t => t.id === tagId);
                  return tag ? (
                    <Badge
                      key={tagId}
                      style={{ backgroundColor: tag.color, color: '#1A1F2C' }}
                      className="text-xs"
                    >
                      {tag.name}
                    </Badge>
                  ) : null;
                })}
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onDownloadDocument(doc)}
                  title="Скачать документ"
                >
                  <Icon name="Download" size={18} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onEditDocument(doc)}
                  title="Редактировать теги"
                >
                  <Icon name="Edit" size={18} />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => onDeleteDocument(doc.id)}
                  title="Удалить документ"
                >
                  <Icon name="Trash2" size={18} />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {documents.length === 0 && (
        <div className="text-center py-16 animate-fade-in">
          <Icon name="SearchX" size={64} className="mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Документы не найдены</h3>
          <p className="text-muted-foreground">
            Попробуйте изменить выбранные фильтры или сбросить их
          </p>
        </div>
      )}
    </Card>
  );
};