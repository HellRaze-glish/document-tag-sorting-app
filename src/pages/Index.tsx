import { useState, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Icon from '@/components/ui/icon';

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  tags: string[];
}

const INITIAL_TAGS: Tag[] = [
  { id: '1200', name: '#1200', color: '#E5DEFF' },
  { id: '200', name: '#200', color: '#FDE1D3' },
  { id: 'договор', name: '#договор', color: '#D3E4FD' },
  { id: 'акт', name: '#акт', color: '#FFDEE2' },
  { id: 'счет', name: '#счет', color: '#FEF7CD' },
  { id: 'отчет', name: '#отчет', color: '#F2FCE2' },
];

const SAMPLE_DOCUMENTS: Document[] = [
  { id: '1', name: 'Договор поставки 2024.pdf', type: 'PDF', size: '2.4 MB', date: '2024-11-10', tags: ['1200', 'договор'] },
  { id: '2', name: 'Акт выполненных работ.docx', type: 'DOCX', size: '156 KB', date: '2024-11-09', tags: ['200', 'акт'] },
  { id: '3', name: 'Счет на оплату № 1200-200.xlsx', type: 'XLSX', size: '89 KB', date: '2024-11-08', tags: ['1200', '200', 'счет'] },
  { id: '4', name: 'Финансовый отчет Q4.pdf', type: 'PDF', size: '3.1 MB', date: '2024-11-07', tags: ['отчет', '1200'] },
  { id: '5', name: 'Договор аренды помещения.pdf', type: 'PDF', size: '1.8 MB', date: '2024-11-05', tags: ['договор'] },
  { id: '6', name: 'Акт сверки взаиморасчетов.xlsx', type: 'XLSX', size: '245 KB', date: '2024-11-03', tags: ['200', 'акт'] },
];

const Index = () => {
  const [tags, setTags] = useState<Tag[]>(INITIAL_TAGS);
  const [documents, setDocuments] = useState<Document[]>(SAMPLE_DOCUMENTS);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#E5DEFF');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFileTags, setSelectedFileTags] = useState<string[]>([]);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const filteredDocuments = selectedTags.length === 0
    ? documents
    : documents.filter(doc => selectedTags.every(tagId => doc.tags.includes(tagId)));

  const handleCreateTag = () => {
    if (newTagName.trim()) {
      const newTag: Tag = {
        id: newTagName.toLowerCase().replace(/[^a-zа-я0-9]/g, ''),
        name: newTagName.startsWith('#') ? newTagName : `#${newTagName}`,
        color: newTagColor,
      };
      setTags([...tags, newTag]);
      setNewTagName('');
      toast({
        title: 'Тег создан',
        description: `Тег ${newTag.name} успешно добавлен`,
      });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const fileExtension = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    const fileSizeInMB = (file.size / (1024 * 1024)).toFixed(2);

    const autoDetectedTags: string[] = [];
    const fileName = file.name.toLowerCase();
    
    tags.forEach(tag => {
      if (fileName.includes(tag.id.toLowerCase())) {
        autoDetectedTags.push(tag.id);
      }
    });

    setSelectedFileTags(autoDetectedTags);
    setUploadDialogOpen(true);

    const newDoc: Document = {
      id: Date.now().toString(),
      name: file.name,
      type: fileExtension,
      size: `${fileSizeInMB} MB`,
      date: new Date().toISOString().split('T')[0],
      tags: autoDetectedTags,
    };

    localStorage.setItem('pendingDocument', JSON.stringify(newDoc));
  };

  const toggleFileTag = (tagId: string) => {
    setSelectedFileTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const confirmUpload = () => {
    const pendingDoc = localStorage.getItem('pendingDocument');
    if (pendingDoc) {
      const doc = JSON.parse(pendingDoc) as Document;
      doc.tags = selectedFileTags;
      setDocuments([doc, ...documents]);
      localStorage.removeItem('pendingDocument');
      setUploadDialogOpen(false);
      setSelectedFileTags([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast({
        title: 'Документ загружен',
        description: `${doc.name} успешно добавлен с ${doc.tags.length} тегами`,
      });
    }
  };

  const openEditDialog = (doc: Document) => {
    setEditingDocument(doc);
    setSelectedFileTags(doc.tags);
    setEditDialogOpen(true);
  };

  const confirmEditTags = () => {
    if (editingDocument) {
      setDocuments(documents.map(doc => 
        doc.id === editingDocument.id 
          ? { ...doc, tags: selectedFileTags }
          : doc
      ));
      toast({
        title: 'Теги обновлены',
        description: `${editingDocument.name} теперь имеет ${selectedFileTags.length} тегов`,
      });
      setEditDialogOpen(false);
      setEditingDocument(null);
      setSelectedFileTags([]);
    }
  };

  const deleteDocument = (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    setDocuments(documents.filter(d => d.id !== docId));
    toast({
      title: 'Документ удален',
      description: `${doc?.name} удален из библиотеки`,
      variant: 'destructive',
    });
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'PDF': return 'FileText';
      case 'DOCX': return 'FileText';
      case 'XLSX': return 'Table';
      default: return 'File';
    }
  };

  const tagStats = tags.map(tag => ({
    ...tag,
    count: documents.filter(doc => doc.tags.includes(tag.id)).length,
  }));

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">DocuVault</h1>
            <p className="text-muted-foreground mt-1">Система управления документами</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Icon name="Plus" size={18} />
                Создать тег
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card">
              <DialogHeader>
                <DialogTitle>Создание нового тега</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="tagName">Название тега</Label>
                  <Input
                    id="tagName"
                    placeholder="Введите название..."
                    value={newTagName}
                    onChange={(e) => setNewTagName(e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tagColor">Цвет тега</Label>
                  <div className="flex gap-2">
                    {['#E5DEFF', '#FDE1D3', '#D3E4FD', '#FFDEE2', '#FEF7CD', '#F2FCE2'].map(color => (
                      <button
                        key={color}
                        onClick={() => setNewTagColor(color)}
                        className={`w-10 h-10 rounded-lg transition-transform hover:scale-110 ${
                          newTagColor === color ? 'ring-2 ring-primary ring-offset-2 ring-offset-card' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
                <Button onClick={handleCreateTag} className="w-full">
                  Создать тег
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-3">
            <Card className="p-6 bg-card animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <Icon name="Filter" size={20} className="text-primary" />
                <h2 className="text-lg font-semibold">Конфигуратор поиска</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Выберите теги для фильтрации документов
              </p>
              <div className="space-y-3">
                {tags.map(tag => (
                  <div key={tag.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox
                      id={tag.id}
                      checked={selectedTags.includes(tag.id)}
                      onCheckedChange={() => toggleTag(tag.id)}
                    />
                    <label
                      htmlFor={tag.id}
                      className="flex-1 flex items-center gap-2 cursor-pointer"
                    >
                      <span
                        className="px-3 py-1 rounded-md text-sm font-medium"
                        style={{
                          backgroundColor: tag.color,
                          color: '#1A1F2C',
                        }}
                      >
                        {tag.name}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ({documents.filter(doc => doc.tags.includes(tag.id)).length})
                      </span>
                    </label>
                  </div>
                ))}
              </div>
              {selectedTags.length > 0 && (
                <Button
                  variant="ghost"
                  className="w-full mt-4"
                  onClick={() => setSelectedTags([])}
                >
                  <Icon name="X" size={16} className="mr-2" />
                  Сбросить фильтры
                </Button>
              )}
            </Card>

            <Card className="p-6 bg-card mt-6 animate-fade-in">
              <div className="flex items-center gap-2 mb-4">
                <Icon name="BarChart3" size={20} className="text-primary" />
                <h2 className="text-lg font-semibold">Статистика</h2>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Всего документов</span>
                  <span className="text-2xl font-bold text-primary">{documents.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Активных тегов</span>
                  <span className="text-2xl font-bold text-primary">{tags.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Найдено</span>
                  <span className="text-2xl font-bold text-accent">{filteredDocuments.length}</span>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-border">
                <h3 className="text-sm font-semibold mb-3">Популярные теги</h3>
                <div className="space-y-2">
                  {tagStats
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 3)
                    .map(tag => (
                      <div key={tag.id} className="flex items-center justify-between">
                        <span
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{ backgroundColor: tag.color, color: '#1A1F2C' }}
                        >
                          {tag.name}
                        </span>
                        <span className="text-sm text-muted-foreground">{tag.count} док.</span>
                      </div>
                    ))}
                </div>
              </div>
            </Card>
          </div>

          <div className="col-span-9">
            <Card className="p-6 bg-card animate-fade-in">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold">Библиотека документов</h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {selectedTags.length > 0 ? (
                      <>Найдено {filteredDocuments.length} документов по фильтрам</>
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
                  onChange={handleFileUpload}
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
                        onClick={() => toggleTag(tagId)}
                      >
                        {tag.name}
                        <Icon name="X" size={14} />
                      </Badge>
                    ) : null;
                  })}
                </div>
              )}

              <div className="grid gap-4">
                {filteredDocuments.map((doc, index) => (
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
                          onClick={() => openEditDialog(doc)}
                        >
                          <Icon name="Edit" size={18} />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => deleteDocument(doc.id)}
                        >
                          <Icon name="Trash2" size={18} />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {filteredDocuments.length === 0 && (
                <div className="text-center py-16 animate-fade-in">
                  <Icon name="SearchX" size={64} className="mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-xl font-semibold mb-2">Документы не найдены</h3>
                  <p className="text-muted-foreground">
                    Попробуйте изменить выбранные фильтры или сбросить их
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>

        <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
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
                    <p className="font-medium">{localStorage.getItem('pendingDocument') && JSON.parse(localStorage.getItem('pendingDocument')!).name}</p>
                    <p className="text-sm text-muted-foreground">
                      {localStorage.getItem('pendingDocument') && JSON.parse(localStorage.getItem('pendingDocument')!).type} • 
                      {localStorage.getItem('pendingDocument') && JSON.parse(localStorage.getItem('pendingDocument')!).size}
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
                      onClick={() => toggleFileTag(tag.id)}
                    >
                      <Checkbox
                        checked={selectedFileTags.includes(tag.id)}
                        onCheckedChange={() => toggleFileTag(tag.id)}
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
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setUploadDialogOpen(false);
                    setSelectedFileTags([]);
                    localStorage.removeItem('pendingDocument');
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                >
                  Отмена
                </Button>
                <Button className="flex-1" onClick={confirmUpload}>
                  <Icon name="Check" size={18} className="mr-2" />
                  Загрузить документ
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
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
                      onClick={() => toggleFileTag(tag.id)}
                    >
                      <Checkbox
                        checked={selectedFileTags.includes(tag.id)}
                        onCheckedChange={() => toggleFileTag(tag.id)}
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
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditDialogOpen(false);
                    setEditingDocument(null);
                    setSelectedFileTags([]);
                  }}
                >
                  Отмена
                </Button>
                <Button className="flex-1" onClick={confirmEditTags}>
                  <Icon name="Check" size={18} className="mr-2" />
                  Сохранить изменения
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Index;