import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import Icon from '@/components/ui/icon';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  tags: string[];
}

interface SearchConfiguratorProps {
  tags: Tag[];
  selectedTags: string[];
  documents: Document[];
  onToggleTag: (tagId: string) => void;
  onClearFilters: () => void;
}

export const SearchConfigurator = ({
  tags,
  selectedTags,
  documents,
  onToggleTag,
  onClearFilters,
}: SearchConfiguratorProps) => {
  return (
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
              onCheckedChange={() => onToggleTag(tag.id)}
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
          onClick={onClearFilters}
        >
          <Icon name="X" size={16} className="mr-2" />
          Сбросить фильтры
        </Button>
      )}
    </Card>
  );
};
