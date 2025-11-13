import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Icon from '@/components/ui/icon';
import { SearchConfigurator, type Tag, type Document } from '@/components/SearchConfigurator';
import { StatisticsPanel } from '@/components/StatisticsPanel';
import { DocumentLibrary } from '@/components/DocumentLibrary';
import { UploadDialogs } from '@/components/UploadDialogs';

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
  const [tags, setTags] = useState<Tag[]>(() => {
    const saved = localStorage.getItem('docuvault_tags');
    return saved ? JSON.parse(saved) : INITIAL_TAGS;
  });
  const [documents, setDocuments] = useState<Document[]>(() => {
    const saved = localStorage.getItem('docuvault_documents');
    return saved ? JSON.parse(saved) : SAMPLE_DOCUMENTS;
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#E5DEFF');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedFileTags, setSelectedFileTags] = useState<string[]>([]);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    localStorage.setItem('docuvault_tags', JSON.stringify(tags));
  }, [tags]);

  useEffect(() => {
    localStorage.setItem('docuvault_documents', JSON.stringify(documents));
  }, [documents]);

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
      const updatedTags = [...tags, newTag];
      setTags(updatedTags);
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
      const updatedDocs = [doc, ...documents];
      setDocuments(updatedDocs);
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
      const updatedDocs = documents.map(doc => 
        doc.id === editingDocument.id 
          ? { ...doc, tags: selectedFileTags }
          : doc
      );
      setDocuments(updatedDocs);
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
    const updatedDocs = documents.filter(d => d.id !== docId);
    setDocuments(updatedDocs);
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

  const handleCancelUpload = () => {
    setUploadDialogOpen(false);
    setSelectedFileTags([]);
    localStorage.removeItem('pendingDocument');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancelEdit = () => {
    setEditDialogOpen(false);
    setEditingDocument(null);
    setSelectedFileTags([]);
  };

  const handleDownloadDocument = (doc: Document) => {
    const blob = new Blob([`Документ: ${doc.name}\nТип: ${doc.type}\nРазмер: ${doc.size}\nДата: ${doc.date}\nТеги: ${doc.tags.join(', ')}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.name}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: 'Документ экспортирован',
      description: `Информация о ${doc.name} сохранена`,
    });
  };

  const handleExportData = () => {
    const data = {
      tags,
      documents,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `docuvault_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({
      title: 'Данные экспортированы',
      description: 'Резервная копия успешно создана',
    });
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.tags && data.documents) {
          setTags(data.tags);
          setDocuments(data.documents);
          toast({
            title: 'Данные импортированы',
            description: 'Резервная копия успешно восстановлена',
          });
        }
      } catch (error) {
        toast({
          title: 'Ошибка импорта',
          description: 'Не удалось прочитать файл',
          variant: 'destructive',
        });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">DocuVault</h1>
            <p className="text-muted-foreground mt-1">Система управления документами</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleExportData}>
              <Icon name="Download" size={18} />
              Экспорт данных
            </Button>
            <Button variant="outline" className="gap-2" onClick={() => importInputRef.current?.click()}>
              <Icon name="Upload" size={18} />
              Импорт данных
            </Button>
            <input
              ref={importInputRef}
              type="file"
              className="hidden"
              accept=".json"
              onChange={handleImportData}
            />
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
        </div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-3">
            <SearchConfigurator
              tags={tags}
              selectedTags={selectedTags}
              documents={documents}
              onToggleTag={toggleTag}
              onClearFilters={() => setSelectedTags([])}
            />
            <StatisticsPanel
              tags={tags}
              documents={documents}
              filteredDocuments={filteredDocuments}
            />
          </div>

          <div className="col-span-9">
            <DocumentLibrary
              documents={filteredDocuments}
              tags={tags}
              selectedTags={selectedTags}
              fileInputRef={fileInputRef}
              onToggleTag={toggleTag}
              onFileUpload={handleFileUpload}
              onEditDocument={openEditDialog}
              onDeleteDocument={deleteDocument}
              onDownloadDocument={handleDownloadDocument}
              getFileIcon={getFileIcon}
            />
          </div>
        </div>

        <UploadDialogs
          uploadDialogOpen={uploadDialogOpen}
          editDialogOpen={editDialogOpen}
          selectedFileTags={selectedFileTags}
          editingDocument={editingDocument}
          tags={tags}
          getFileIcon={getFileIcon}
          onUploadDialogChange={setUploadDialogOpen}
          onEditDialogChange={setEditDialogOpen}
          onToggleFileTag={toggleFileTag}
          onConfirmUpload={confirmUpload}
          onConfirmEdit={confirmEditTags}
          onCancelUpload={handleCancelUpload}
          onCancelEdit={handleCancelEdit}
        />
      </div>
    </div>
  );
};

export default Index;