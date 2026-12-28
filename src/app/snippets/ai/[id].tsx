import { useLocalSearchParams } from 'expo-router';

import { AIAssistantScreen } from '@/features/ai';

export default function SnippetAIAssistantRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AIAssistantScreen snippetId={id ?? ''} />;
}
