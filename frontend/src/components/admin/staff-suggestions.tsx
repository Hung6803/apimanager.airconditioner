'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { StaffSuggestion } from '@/types/admin';
import { UserPlus } from 'lucide-react';

interface StaffSuggestionsProps {
  suggestions: StaffSuggestion[];
  onAssign: (staffId: number) => void;
  isLoading?: boolean;
}

export function StaffSuggestions({
  suggestions,
  onAssign,
  isLoading,
}: StaffSuggestionsProps) {
  if (!suggestions || suggestions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Gợi ý nhân viên</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Chọn công việc để xem gợi ý
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Gợi ý nhân viên</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.staff_id}
            className="p-3 border rounded-lg space-y-2"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium">
                  {'name' in suggestion && suggestion.name
                    ? suggestion.name
                    : ('staff_name' in suggestion
                        ? (suggestion as any).staff_name
                        : 'Nhân viên')}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-muted-foreground">Điểm:</span>
                  <Badge
                    variant={(suggestion.score || 0) >= 80 ? 'default' : 'secondary'}
                  >
                    {suggestion.score}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    ({'jobs_today' in suggestion ? suggestion.jobs_today : 0} việc hôm nay)
                  </span>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => onAssign(Number(suggestion.staff_id))}
                disabled={isLoading}
              >
                <UserPlus className="h-4 w-4 mr-1" />
                Phân công
              </Button>
            </div>

            {/* Reasons */}
            {suggestion.reasons.length > 0 && (
              <ul className="text-sm text-green-600 space-y-0.5">
                {suggestion.reasons.map((reason, i) => (
                  <li key={i}>+ {reason}</li>
                ))}
              </ul>
            )}

            {/* Warnings */}
            {suggestion.warnings.length > 0 && (
              <ul className="text-sm text-orange-500 space-y-0.5">
                {suggestion.warnings.map((warning, i) => (
                  <li key={i}>! {warning}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
