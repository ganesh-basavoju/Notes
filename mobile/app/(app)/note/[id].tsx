import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import api from '../../../services/api';
import clsx from 'clsx';

export default function NoteDetails() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const fetchNoteDetails = async () => {
        const { data } = await api.get(`/notes/${id}`);
        return data;
    };

    const { data, isLoading } = useQuery({
        queryKey: ['note', id],
        queryFn: fetchNoteDetails,
        enabled: !!id
    });

    if (isLoading) {
        return <View className="flex-1 bg-brand-black justify-center items-center"><ActivityIndicator color="#4f46e5" /></View>;
    }

    const { note, tasks } = data || {};

    return (
        <ScrollView className="flex-1 bg-brand-dark">
            <View className="p-6 pt-12 border-b border-white/10 bg-brand-black">
                <TouchableOpacity onPress={() => router.back()} className="mb-4">
                    <Text className="text-brand-textDim">← Back</Text>
                </TouchableOpacity>
                <Text className="text-brand-text text-xl font-bold">Session Review</Text>
                <Text className="text-brand-textDim text-sm">{note?.source} • {new Date(note?.createdAt).toLocaleDateString()}</Text>
                <View className="mt-2 flex-row">
                    <Text className={clsx(
                        "text-xs px-2 py-1 rounded",
                        note?.status === 'Ready' ? "bg-brand-emerald/20 text-brand-emerald" : "bg-brand-indigo/20 text-brand-indigo"
                    )}>{note?.status}</Text>
                </View>
            </View>

            <View className="p-6 space-y-6">
                {/* Summary */}
                <View className="bg-brand-surface p-4 rounded-xl border border-white/5">
                    <Text className="text-brand-text font-bold mb-2">Summary</Text>
                    <Text className="text-brand-textDim">{note?.summary || "No summary available."}</Text>
                </View>

                {/* Action Items */}
                <View>
                    <Text className="text-brand-text font-bold mb-4 text-lg">Action Items</Text>
                    {tasks?.length === 0 ? <Text className="text-brand-textDim">No tasks detected.</Text> : tasks?.map((task: any) => (
                        <View key={task._id} className="bg-brand-surface p-4 rounded-xl border border-white/5 mb-3">
                            <View className="flex-row justify-between">
                                <Text className="text-brand-text font-semibold flex-1">{task.title}</Text>
                                <Text className={clsx("text-xs font-bold", task.priority === 'High' ? "text-red-400" : "text-brand-emerald")}>{task.priority}</Text>
                            </View>
                            <Text className="text-brand-textDim text-sm mt-1">{task.description}</Text>
                        </View>
                    ))}
                </View>

                {/* Issues & Risks */}
                {note?.issues?.length > 0 && (
                    <View>
                        <Text className="text-brand-text font-bold mb-4 text-lg text-red-400">Issues & Risks</Text>
                        {note.issues.map((issue: any, index: number) => (
                            <View key={index} className="bg-red-900/10 p-4 rounded-xl border border-red-500/20 mb-3">
                                <Text className="text-red-200 font-semibold">{issue.title}</Text>
                                <Text className="text-red-200/70 text-sm mt-1">{issue.description}</Text>
                                {issue.recommendation && <Text className="text-red-200/50 text-xs mt-2">Rec: {issue.recommendation}</Text>}
                            </View>
                        ))}
                    </View>
                )}

                {/* Change Order Candidates */}
                {note?.changeOrderCandidates?.length > 0 && (
                    <View>
                        <Text className="text-brand-text font-bold mb-4 text-lg text-yellow-400">Change Candidates</Text>
                        {note.changeOrderCandidates.map((co: any, index: number) => (
                            <View key={index} className="bg-yellow-900/10 p-4 rounded-xl border border-yellow-500/20 mb-3">
                                <Text className="text-yellow-200 font-semibold">{co.description}</Text>
                                <Text className="text-yellow-200/70 text-sm mt-1">{co.reason}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* Transcript */}
                <View className="pb-10">
                    <Text className="text-brand-text font-bold mb-2">Transcript</Text>
                    <Text className="text-brand-textDim leading-6">{note?.transcript || "No transcript available."}</Text>
                </View>
            </View>
        </ScrollView>
    );
}
