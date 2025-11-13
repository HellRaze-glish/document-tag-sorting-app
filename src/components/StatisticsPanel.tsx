import { Card } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import type { Tag, Document } from './SearchConfigurator';

interface StatisticsPanelProps {
  tags: Tag[];
  documents: Document[];
  filteredDocuments: Document[];
}

export const StatisticsPanel = ({ tags, documents, filteredDocuments }: StatisticsPanelProps) => {
  const tagStats = tags.map(tag => ({
    ...tag,
    count: documents.filter(doc => doc.tags.includes(tag.id)).length,
  }));

  return (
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
  );
};
