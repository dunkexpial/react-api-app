import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';

type Repository = {
  id: number;
  name: string;
  owner: string;
  description: string;
  stars: number;
  language: string;
  color: string;
};

const COLORS = {
  primary: '#0366d6',
  background: '#f6f8fa',
  surface: '#ffffff',
  text: '#24292e',
  textSecondary: '#586069',
  error: '#d73a49',
  success: '#28a745',
};

export default function App() {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [filtered, setFiltered] = useState<Repository[]>([]);
  const [search, setSearch] = useState('react');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRepositories = async (query: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const apiUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=12`;
      const response = await fetch(apiUrl);
      
      if (!response.ok) throw new Error(`Erro HTTP ${response.status}`);
      
      const data = await response.json();
      const colors = ['#0366d6', '#d73a49', '#28a745', '#6f42c1', '#fd7e14', '#0d47a1', '#00796b', '#f57c00', '#c2185b', '#00897b', '#1565c0', '#6a1b9a'];
      
      const repoList: Repository[] = (data.items || []).map((item: any, idx: number) => ({
        id: item.id,
        name: item.name,
        owner: item.owner.login,
        description: item.description || 'Sem descrição',
        stars: item.stargazers_count,
        language: item.language || 'N/A',
        color: colors[idx % colors.length],
      }));

      setRepos(repoList);
      setFiltered(repoList);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositories('react');
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    const filtered = repos.filter(repo =>
      repo.name.toLowerCase().includes(text.toLowerCase()) ||
      repo.owner.toLowerCase().includes(text.toLowerCase())
    );
    setFiltered(filtered);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>GitHub Repositórios</Text>
        <Text style={styles.subtitle}>Explore os projetos mais populares</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchSection}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Pesquisar repositórios..."
          placeholderTextColor={COLORS.textSecondary}
        />
        <TouchableOpacity 
          style={styles.searchButton}
          onPress={() => fetchRepositories(search)}
        >
          <Text style={styles.searchButtonText}>🔍</Text>
        </TouchableOpacity>
      </View>

      {/* Loading */}
      {loading && (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Carregando repositórios...</Text>
        </View>
      )}

      {/* Error */}
      {error && !loading && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Erro na Conexão</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={() => fetchRepositories(search)}
          >
            <Text style={styles.retryButtonText}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* No Results */}
      {!loading && !error && filtered.length === 0 && (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>Nenhum repositório encontrado</Text>
        </View>
      )}

      {/* Repository List */}
      {!loading && !error && (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.repoCard}>
              <View style={[styles.colorBar, { backgroundColor: item.color }]} />
              
              <View style={styles.cardContent}>
                <View style={styles.titleRow}>
                  <Text style={styles.repoName} numberOfLines={1}>{item.name}</Text>
                  <View style={styles.starBadge}>
                    <Text style={styles.starText}>⭐ {item.stars}</Text>
                  </View>
                </View>

                <Text style={styles.owner}>Por {item.owner}</Text>
                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>

                <View style={styles.footer}>
                  <View style={styles.languageBadge}>
                    <Text style={styles.languageText}>{item.language}</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
        />
      )}

      {/* Result Count */}
      {!loading && !error && filtered.length > 0 && (
        <View style={styles.resultFooter}>
          <Text style={styles.resultText}>{filtered.length} repositório(s) encontrado(s)</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },

  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: COLORS.background,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: '#e1e4e8',
  },
  searchButton: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 18,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.error,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 6,
  },
  retryButtonText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  repoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e1e4e8',
    flexDirection: 'row',
  },
  colorBar: {
    width: 4,
  },
  cardContent: {
    flex: 1,
    padding: 12,
  },

  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  repoName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.primary,
  },
  starBadge: {
    backgroundColor: '#ffeaa7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  starText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f39c12',
  },

  owner: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },

  footer: {
    flexDirection: 'row',
    gap: 8,
  },
  languageBadge: {
    backgroundColor: '#e1e4e8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  languageText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.text,
  },

  resultFooter: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
    alignItems: 'center',
  },
  resultText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
