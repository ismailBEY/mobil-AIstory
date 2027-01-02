import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../auth/auth_controller.dart';
import 'shared.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(authControllerProvider).user ?? {};
    final canLearn = hasAnyRole(user, {'learner', 'admin'});
    final name = user['username']?.toString() ?? 'Öğrenci';
    return ScreenFrame(
      title: 'English Stories',
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text(
            'Merhaba, $name 👋',
            style: Theme.of(context).textTheme.headlineSmall
                ?.copyWith(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 8),
          const Text('Bugün kısa bir hikâyeyle İngilizce pratiği yap.'),
          const SizedBox(height: 20),
          Card(
            color: const Color(0xFFE5F0E8),
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Row(
                children: [
                  const Icon(
                    Icons.local_fire_department,
                    color: Color(0xFF236B4A),
                    size: 34,
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Öğrenme ilerlemen',
                          style: TextStyle(fontWeight: FontWeight.w700),
                        ),
                        Text(
                          '${user['xp'] ?? 0} XP  ·  ${user['streak'] ?? 0} günlük seri',
                        ),
                      ],
                    ),
                  ),
                  Text(
                    '${user['preferred_level'] ?? 'A1'}',
                    style: const TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          if (canLearn)
            _ActionCard(
              icon: Icons.auto_awesome,
              title: 'Yeni hikâye üret',
              subtitle: 'Seviyeni ve konunu seç.',
              onTap: () => context.go('/stories/generate'),
            ),
          if (canLearn)
            _ActionCard(
              icon: Icons.bookmarks_outlined,
              title: 'Kitaplığım',
              subtitle: 'Kaydettiğin hikâyelere dön.',
              onTap: () => context.go('/library'),
            ),
          _ActionCard(
            icon: Icons.explore_outlined,
            title: 'Topluluğu keşfet',
            subtitle: 'Paylaşılan hikâyeleri oku.',
            onTap: () => context.go('/explore'),
          ),
          if (canLearn)
            _ActionCard(
              icon: Icons.bar_chart_rounded,
              title: 'Etkinlik raporu',
              subtitle: 'Okuma ve test geçmişini gör.',
              onTap: () => context.push('/activity'),
            ),
          _ActionCard(
            icon: Icons.emoji_events_outlined,
            title: 'Lider tablosu',
            subtitle: 'Diğer öğrenenlerle ilerlemeni karşılaştır.',
            onTap: () => context.push('/leaderboard'),
          ),
        ],
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  const _ActionCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.symmetric(vertical: 6),
    child: ListTile(
      leading: Icon(icon, color: const Color(0xFF236B4A)),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
      subtitle: Text(subtitle),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
    ),
  );
}

class StoryGeneratorScreen extends StatefulWidget {
  const StoryGeneratorScreen({super.key});
  @override
  State<StoryGeneratorScreen> createState() => _StoryGeneratorScreenState();
}

class _StoryGeneratorScreenState extends State<StoryGeneratorScreen> {
  final _topic = TextEditingController();
  String _level = 'A1';
  String _sourceLanguage = 'English';
  String _targetLanguage = 'Turkish';

  @override
  void dispose() {
    _topic.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Hikâye üret',
    child: ListView(
      padding: const EdgeInsets.all(20),
      children: [
        const Text('İlgi alanına uygun, seviyene göre bir hikâye hazırla.'),
        const SizedBox(height: 20),
        DropdownButtonFormField<String>(
          initialValue: _level,
          decoration: const InputDecoration(labelText: 'İngilizce seviyesi'),
          items: const [
            'A1',
            'A2',
            'B1',
            'B2',
            'C1',
          ].map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(),
          onChanged: (v) => setState(() => _level = v ?? 'A1'),
        ),
        const SizedBox(height: 14),
        TextField(
          controller: _topic,
          maxLength: 160,
          decoration: const InputDecoration(
            labelText: 'Hikâye konusu',
            hintText: 'Örn. İstanbul’da kaybolan bir kedi',
          ),
          textCapitalization: TextCapitalization.sentences,
        ),
        const SizedBox(height: 14),
        DropdownButtonFormField<String>(
          initialValue: _sourceLanguage,
          decoration: const InputDecoration(labelText: 'Hikâye dili'),
          items: const [
            'English',
            'Spanish',
            'French',
            'German',
            'Italian',
          ].map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(),
          onChanged: (v) => setState(() => _sourceLanguage = v ?? 'English'),
        ),
        const SizedBox(height: 14),
        DropdownButtonFormField<String>(
          initialValue: _targetLanguage,
          decoration: const InputDecoration(labelText: 'Çeviri dili'),
          items: const [
            'Turkish',
            'English',
            'Spanish',
            'French',
            'German',
          ].map((v) => DropdownMenuItem(value: v, child: Text(v))).toList(),
          onChanged: (v) => setState(() => _targetLanguage = v ?? 'Turkish'),
        ),
        const SizedBox(height: 24),
        FilledButton.icon(
          onPressed: () {
            final topic = _topic.text.trim();
            if (topic.isEmpty) {
              showMessage(context, 'Bir konu gir.');
              return;
            }
            if (_sourceLanguage == _targetLanguage) {
              showMessage(context, 'Hikâye ve çeviri dili farklı olmalı.');
              return;
            }
            context.push(
              '/stories/generating',
              extra: {
                'level': _level,
                'topic': topic,
                'sourceLanguage': _sourceLanguage,
                'targetLanguage': _targetLanguage,
              },
            );
          },
          icon: const Icon(Icons.auto_awesome),
          label: const Text('Hikâye oluştur'),
        ),
      ],
    ),
  );
}

class StoryGeneratingScreen extends ConsumerStatefulWidget {
  const StoryGeneratingScreen({required this.request, super.key});
  final Map<String, dynamic> request;
  @override
  ConsumerState<StoryGeneratingScreen> createState() =>
      _StoryGeneratingScreenState();
}

class _StoryGeneratingScreenState extends ConsumerState<StoryGeneratingScreen> {
  String? _error;
  bool _started = false;
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_started) {
      _started = true;
      _generate();
    }
  }

  Future<void> _generate() async {
    try {
      final response = await appDio(ref)
          .post('stories/generate', data: widget.request);
      if (!mounted) return;
      final story = asMap(response.data);
      context.go('/stories/${story['id']}/read', extra: story);
    } catch (error) {
      if (mounted) setState(() => _error = readableError(error));
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Hikâye hazırlanıyor',
    child: _error == null
        ? const LoadingPanel(label: 'Yapay zekâ hikâyeni hazırlıyor…')
        : ErrorPanel(
            message: _error!,
            onRetry: () => setState(() {
              _error = null;
              _generate();
            }),
          ),
  );
}

class StoryReaderScreen extends ConsumerStatefulWidget {
  const StoryReaderScreen({required this.storyId, this.story, super.key});
  final String storyId;
  final Map<String, dynamic>? story;
  @override
  ConsumerState<StoryReaderScreen> createState() => _StoryReaderScreenState();
}

class _StoryReaderScreenState extends ConsumerState<StoryReaderScreen> {
  final _scrollController = ScrollController();
  Map<String, dynamic>? _story;
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _story = widget.story;
    if (_story != null) {
      _loading = false;
      _restoreProgress();
    } else {
      _load();
    }
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('stories/${widget.storyId}');
      if (mounted) {
        setState(() {
          _story = asMap(response.data);
          _error = null;
          _loading = false;
        });
        if (hasAnyRole(ref.read(authControllerProvider).user, {
          'learner',
          'admin',
        })) {
          _restoreProgress();
        }
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _saveProgress(bool complete) async {
    try {
      await appDio(ref).put(
        'stories/${widget.storyId}/progress',
        data: {
          'lastPosition': _scrollController.hasClients
              ? _scrollController.offset.round()
              : 0,
          'completed': complete,
        },
      );
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  Future<void> _restoreProgress() async {
    if (!hasAnyRole(ref.read(authControllerProvider).user, {
      'learner',
      'admin',
    })) {
      return;
    }
    try {
      final response = await appDio(ref)
          .get('stories/${widget.storyId}/progress');
      final position =
          (asMap(response.data)['last_position'] as num?)?.toDouble() ?? 0;
      if (!mounted || position <= 0) return;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && _scrollController.hasClients) {
          _scrollController.jumpTo(
            position
                .clamp(0, _scrollController.position.maxScrollExtent)
                .toDouble(),
          );
        }
      });
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const ScreenFrame(title: 'Hikâye', child: LoadingPanel());
    }
    if (_error != null) {
      return ScreenFrame(
        title: 'Hikâye',
        child: ErrorPanel(message: _error!, onRetry: _load),
      );
    }
    final story = _story ?? {};
    final canLearn = hasAnyRole(ref.watch(authControllerProvider).user, {
      'learner',
      'admin',
    });
    return ScreenFrame(
      title: storyTitle(story),
      actions: canLearn
          ? [
              IconButton(
                tooltip: 'Kitaplığa ekle',
                onPressed: () async {
                  try {
                    await appDio(ref).post(
                      'user/bookmarks',
                      data: {'storyId': int.parse(widget.storyId)},
                    );
                    if (context.mounted) {
                      showMessage(context, 'Kitaplığa kaydedildi.');
                    }
                  } catch (error) {
                    if (context.mounted) {
                      showMessage(context, readableError(error));
                    }
                  }
                },
                icon: const Icon(Icons.bookmark_add_outlined),
              ),
            ]
          : null,
      child: ListView(
        controller: _scrollController,
        padding: const EdgeInsets.all(20),
        children: [
          Wrap(
            spacing: 8,
            children: [
              Chip(label: Text(story['level']?.toString() ?? 'A1')),
              Chip(
                label: Text(
                  '${story['source_language'] ?? 'English'} → ${story['target_language'] ?? 'Turkish'}',
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Text(
            story['source_text']?.toString() ?? '',
            style: const TextStyle(fontSize: 18, height: 1.65),
          ),
          const SizedBox(height: 18),
          const Divider(),
          Text(
            story['translated_text']?.toString() ?? '',
            style: const TextStyle(
              fontSize: 17,
              height: 1.65,
              color: Color(0xFF526159),
            ),
          ),
          if (asMap(asMap(story['structured_content'])['info']).isNotEmpty) ...[
            const SizedBox(height: 20),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Hikâye hakkında',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    Text(asMap(asMap(story['structured_content'])['info'])
                            ['summary']?.toString() ?? ''),
                    for (final point in
                        (asMap(asMap(story['structured_content'])['info'])
                                ['keyPoints'] as List? ?? const []))
                      Padding(
                        padding: const EdgeInsets.only(top: 6),
                        child: Text('• ${point.toString()}'),
                      ),
                  ],
                ),
              ),
            ),
          ],
          if (canLearn) ...[
            const SizedBox(height: 20),
            StoryQuestionPreview(storyId: widget.storyId),
            const SizedBox(height: 24),
            FilledButton.icon(
              onPressed: () async {
                await _saveProgress(true);
                if (context.mounted) {
                  context.push('/stories/${widget.storyId}/quiz', extra: story);
                }
              },
              icon: const Icon(Icons.quiz_outlined),
              label: const Text('Anlama testine geç'),
            ),
            TextButton(
              onPressed: () => _saveProgress(false),
              child: const Text('Okuma konumunu kaydet'),
            ),
          ],
        ],
      ),
    );
  }
}

class StoryQuestionPreview extends ConsumerStatefulWidget {
  const StoryQuestionPreview({required this.storyId, super.key});
  final String storyId;

  @override
  ConsumerState<StoryQuestionPreview> createState() => _StoryQuestionPreviewState();
}

class _StoryQuestionPreviewState extends ConsumerState<StoryQuestionPreview> {
  late Future<List<Map<String, dynamic>>> _questions;

  Future<List<Map<String, dynamic>>> _load() async {
    final response = await appDio(ref).get('stories/${widget.storyId}/questions');
    return asMapList(response.data);
  }

  @override
  void initState() {
    super.initState();
    _questions = _load();
  }

  @override
  void didUpdateWidget(covariant StoryQuestionPreview oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.storyId != widget.storyId) _questions = _load();
  }

  @override
  Widget build(BuildContext context) => FutureBuilder<List<Map<String, dynamic>>>(
    future: _questions,
    builder: (context, snapshot) {
      if (snapshot.connectionState != ConnectionState.done) {
        return const LinearProgressIndicator();
      }
      if (snapshot.hasError) {
        return TextButton(
          onPressed: () => setState(() => _questions = _load()),
          child: const Text('Soruları yeniden yükle'),
        );
      }
      final questions = snapshot.data ?? [];
      if (questions.isEmpty) return const SizedBox.shrink();
      return Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Hikâye soruları', style: Theme.of(context).textTheme.titleMedium),
              for (var i = 0; i < questions.length; i++)
                Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: Text('${i + 1}. ${questions[i]['question'] ?? ''}'),
                ),
            ],
          ),
        ),
      );
    },
  );
}

class StoryQuizScreen extends ConsumerStatefulWidget {
  const StoryQuizScreen({required this.storyId, this.story, super.key});
  final String storyId;
  final Map<String, dynamic>? story;
  @override
  ConsumerState<StoryQuizScreen> createState() => _StoryQuizScreenState();
}

class _StoryQuizScreenState extends ConsumerState<StoryQuizScreen> {
  List<Map<String, dynamic>> _questions = [];
  final Map<int, int> _answers = {};
  String? _error;
  bool _loading = true;
  bool _sending = false;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref)
          .get('stories/${widget.storyId}/questions');
      if (mounted) {
        setState(() {
          _questions = asMapList(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _submit() async {
    if (_answers.length != _questions.length) {
      showMessage(context, 'Devam etmeden önce her soruyu yanıtla.');
      return;
    }
    setState(() => _sending = true);
    try {
      final response = await appDio(ref).post(
        'stories/${widget.storyId}/quiz-attempts',
        data: {
          'answers': _answers.entries
              .map((e) => {'questionId': e.key, 'optionId': e.value})
              .toList(),
        },
      );
      if (mounted) {
        context.go(
          '/stories/${widget.storyId}/result',
          extra: asMap(response.data),
        );
      }
    } catch (error) {
      if (mounted) {
        setState(() => _sending = false);
        showMessage(context, readableError(error));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const ScreenFrame(title: 'Anlama testi', child: LoadingPanel());
    }
    if (_error != null) {
      return ScreenFrame(
        title: 'Anlama testi',
        child: ErrorPanel(message: _error!, onRetry: _load),
      );
    }
    if (_questions.isEmpty) {
      return const ScreenFrame(
        title: 'Anlama testi',
        child: EmptyPanel(
          title: 'Test hazır değil',
          body: 'Bu hikâyede henüz anlama sorusu bulunmuyor.',
        ),
      );
    }
    return ScreenFrame(
      title: 'Anlama testi',
      child: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          for (final question in _questions)
            Card(
              margin: const EdgeInsets.only(bottom: 14),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      question['question']?.toString() ?? '',
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 8),
                    RadioGroup<int>(
                      groupValue: _answers[(question['id'] as num).toInt()],
                      onChanged: (value) => setState(
                        () =>
                            _answers[(question['id'] as num).toInt()] = value!,
                      ),
                      child: Column(
                        children: [
                          for (final option in asMapList(question['options']))
                            RadioListTile<int>(
                              contentPadding: EdgeInsets.zero,
                              dense: true,
                              title: Text(option['label']?.toString() ?? ''),
                              value: (option['id'] as num).toInt(),
                            ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          FilledButton(
            onPressed: _sending ? null : _submit,
            child: _sending
                ? const CircularProgressIndicator()
                : const Text('Testi tamamla'),
          ),
        ],
      ),
    );
  }
}

class QuizResultScreen extends StatelessWidget {
  const QuizResultScreen({
    required this.storyId,
    required this.result,
    super.key,
  });
  final String storyId;
  final Map<String, dynamic> result;
  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Test sonucu',
    child: Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.emoji_events_rounded,
              color: Color(0xFF236B4A),
              size: 72,
            ),
            const SizedBox(height: 14),
            Text(
              '${result['score'] ?? 0} / ${result['total'] ?? 0}',
              style: Theme.of(context).textTheme.headlineMedium
                  ?.copyWith(fontWeight: FontWeight.w800),
            ),
            Text(
              '%${result['percent'] ?? 0} doğru  ·  +${result['xpEarned'] ?? 0} XP',
            ),
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () => context.go('/stories/$storyId/quiz'),
              child: const Text('Tekrar dene'),
            ),
            TextButton(
              onPressed: () => context.go('/dashboard'),
              child: const Text('Ana sayfaya dön'),
            ),
          ],
        ),
      ),
    ),
  );
}

class LibraryScreen extends ConsumerStatefulWidget {
  const LibraryScreen({super.key});
  @override
  ConsumerState<LibraryScreen> createState() => _LibraryScreenState();
}

class _LibraryScreenState extends ConsumerState<LibraryScreen> {
  List<Map<String, dynamic>> _stories = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await appDio(ref).get('stories');
      if (mounted) {
        setState(() {
          _stories = asMapList(response.data);
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Kitaplığım',
    actions: [
      IconButton(
        onPressed: () => context.push('/library/search'),
        icon: const Icon(Icons.search),
      ),
    ],
    child: _loading
        ? const LoadingPanel()
        : _error != null
        ? ErrorPanel(message: _error!, onRetry: _load)
        : _stories.isEmpty
        ? EmptyPanel(
            title: 'Kitaplığın boş',
            body: 'İlk hikâyeni oluşturup buraya kaydet.',
            action: FilledButton(
              onPressed: () => context.go('/stories/generate'),
              child: const Text('Hikâye oluştur'),
            ),
          )
        : RefreshIndicator(
            onRefresh: _load,
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _stories.length,
              itemBuilder: (context, index) {
                final story = _stories[index];
                return _StoryTile(
                  story: story,
                  onTap: () =>
                      context.push('/library/${story['id']}', extra: story),
                );
              },
            ),
          ),
  );
}

class LibrarySearchScreen extends ConsumerStatefulWidget {
  const LibrarySearchScreen({super.key});
  @override
  ConsumerState<LibrarySearchScreen> createState() =>
      _LibrarySearchScreenState();
}

class _LibrarySearchScreenState extends ConsumerState<LibrarySearchScreen> {
  final _query = TextEditingController();
  List<Map<String, dynamic>> _stories = [];
  String _level = 'Tümü';
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _query.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('stories');
      if (mounted) {
        setState(() {
          _stories = asMapList(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _stories
        .where(
          (story) =>
              (story['topic']?.toString().toLowerCase().contains(
                    _query.text.toLowerCase(),
                  ) ??
                  false) &&
              (_level == 'Tümü' || story['level'] == _level),
        )
        .toList();
    return ScreenFrame(
      title: 'Kitaplıkta ara',
      child: _loading
          ? const LoadingPanel()
          : _error != null
          ? ErrorPanel(message: _error!, onRetry: _load)
          : Column(
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
                  child: TextField(
                    controller: _query,
                    onChanged: (_) => setState(() {}),
                    decoration: const InputDecoration(
                      prefixIcon: Icon(Icons.search),
                      labelText: 'Konuya göre ara',
                    ),
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: DropdownButtonFormField<String>(
                    initialValue: _level,
                    decoration: const InputDecoration(
                      labelText: 'Seviye filtresi',
                    ),
                    items: const ['Tümü', 'A1', 'A2', 'B1', 'B2', 'C1']
                        .map((v) => DropdownMenuItem(value: v, child: Text(v)))
                        .toList(),
                    onChanged: (v) => setState(() => _level = v ?? 'Tümü'),
                  ),
                ),
                Expanded(
                  child: filtered.isEmpty
                      ? const EmptyPanel(
                          title: 'Eşleşen hikâye yok',
                          body: 'Arama veya seviye filtresini değiştir.',
                        )
                      : ListView(
                          children: [
                            for (final story in filtered)
                              _StoryTile(
                                story: story,
                                onTap: () => context.push(
                                  '/library/${story['id']}',
                                  extra: story,
                                ),
                              ),
                          ],
                        ),
                ),
              ],
            ),
    );
  }
}

class StoryDetailScreen extends ConsumerStatefulWidget {
  const StoryDetailScreen({required this.storyId, this.story, super.key});
  final String storyId;
  final Map<String, dynamic>? story;
  @override
  ConsumerState<StoryDetailScreen> createState() => _StoryDetailScreenState();
}

class _StoryDetailScreenState extends ConsumerState<StoryDetailScreen> {
  Map<String, dynamic>? _story;
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _story = widget.story;
    if (_story == null) {
      _load();
    } else {
      _loading = false;
    }
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('stories/${widget.storyId}');
      if (mounted) {
        setState(() {
          _story = asMap(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _share() async {
    try {
      final shared =
          (_story?['is_shared'] == 1 || _story?['is_shared'] == true);
      await appDio(
        ref,
      ).patch('stories/${widget.storyId}/share', data: {'isShared': !shared});
      if (mounted) {
        setState(() => _story?['is_shared'] = shared ? 0 : 1);
        showMessage(
          context,
          shared ? 'Paylaşım kapatıldı.' : 'Hikâye toplulukla paylaşıldı.',
        );
      }
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  Future<void> _delete() async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Hikâye silinsin mi?'),
        content: const Text('Bu işlem geri alınamaz.'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Vazgeç'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Sil'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;
    try {
      await appDio(ref).delete('stories/${widget.storyId}');
      if (mounted) context.go('/library');
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const ScreenFrame(
        title: 'Hikâye ayrıntısı',
        child: LoadingPanel(),
      );
    }
    if (_error != null) {
      return ScreenFrame(
        title: 'Hikâye ayrıntısı',
        child: ErrorPanel(message: _error!, onRetry: _load),
      );
    }
    final story = _story ?? {};
    return ScreenFrame(
      title: 'Hikâye ayrıntısı',
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text(
            storyTitle(story),
            style: Theme.of(context).textTheme.headlineSmall
                ?.copyWith(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 10),
          Text('${story['level'] ?? ''} · ${prettyDate(story['created_at'])}'),
          const SizedBox(height: 16),
          Text(
            story['source_text']?.toString() ?? '',
            maxLines: 4,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: () =>
                context.push('/stories/${widget.storyId}/read', extra: story),
            child: const Text('Hikâyeyi oku'),
          ),
          OutlinedButton.icon(
            onPressed: _share,
            icon: const Icon(Icons.public),
            label: Text(
              story['is_shared'] == 1
                  ? 'Paylaşımı durdur'
                  : 'Toplulukla paylaş',
            ),
          ),
          TextButton.icon(
            onPressed: _delete,
            icon: const Icon(Icons.delete_outline),
            label: const Text('Hikâyeyi sil'),
          ),
        ],
      ),
    );
  }
}

class ExploreScreen extends ConsumerStatefulWidget {
  const ExploreScreen({super.key});
  @override
  ConsumerState<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends ConsumerState<ExploreScreen> {
  List<Map<String, dynamic>> _stories = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('stories/explore');
      if (mounted) {
        setState(() {
          _stories = asMapList(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Keşfet',
    actions: [
      IconButton(
        onPressed: () => context.push('/leaderboard'),
        icon: const Icon(Icons.emoji_events_outlined),
      ),
    ],
    child: _loading
        ? const LoadingPanel()
        : _error != null
        ? ErrorPanel(message: _error!, onRetry: _load)
        : _stories.isEmpty
        ? const EmptyPanel(
            title: 'Henüz paylaşılan hikâye yok',
            body: 'Bir hikâye üretip toplulukla paylaşarak akışı başlat.',
          )
        : RefreshIndicator(
            onRefresh: _load,
            child: ListView.builder(
              padding: const EdgeInsets.all(12),
              itemCount: _stories.length,
              itemBuilder: (context, index) {
                final story = _stories[index];
                return _StoryTile(
                  story: story,
                  onTap: () =>
                      context.push('/explore/${story['id']}', extra: story),
                  community: true,
                );
              },
            ),
          ),
  );
}

class CommunityStoryScreen extends ConsumerStatefulWidget {
  const CommunityStoryScreen({required this.storyId, this.story, super.key});
  final String storyId;
  final Map<String, dynamic>? story;
  @override
  ConsumerState<CommunityStoryScreen> createState() =>
      _CommunityStoryScreenState();
}

class _CommunityStoryScreenState extends ConsumerState<CommunityStoryScreen> {
  Map<String, dynamic>? _story;
  List<Map<String, dynamic>> _comments = [];
  final _comment = TextEditingController();
  String? _error;
  bool _loading = true;
  bool _sending = false;
  @override
  void initState() {
    super.initState();
    _story = widget.story;
    _load();
  }

  @override
  void dispose() {
    _comment.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final storyResponse = _story == null
          ? await appDio(ref).get('stories/${widget.storyId}')
          : null;
      final comments = await appDio(ref)
          .get('stories/${widget.storyId}/comments');
      if (mounted) {
        setState(() {
          _story ??= asMap(storyResponse?.data);
          _comments = asMapList(comments.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  Future<void> _send() async {
    final body = _comment.text.trim();
    if (body.isEmpty) return;
    setState(() => _sending = true);
    try {
      await appDio(ref)
          .post('stories/${widget.storyId}/comments', data: {'body': body});
      _comment.clear();
      if (mounted) setState(() => _sending = false);
      await _load();
      if (mounted) showMessage(context, 'Yorum eklendi.');
    } catch (error) {
      if (mounted) {
        setState(() => _sending = false);
        showMessage(context, readableError(error));
      }
    }
  }

  Future<void> _hideComment(Map<String, dynamic> comment) async {
    try {
      await appDio(ref).patch(
        'comments/${comment['id']}/moderation',
        data: {'status': 'hidden'},
      );
      await _load();
      if (mounted) showMessage(context, 'Yorum gizlendi.');
    } catch (error) {
      if (mounted) showMessage(context, readableError(error));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const ScreenFrame(
        title: 'Topluluk hikâyesi',
        child: LoadingPanel(),
      );
    }
    if (_error != null) {
      return ScreenFrame(
        title: 'Topluluk hikâyesi',
        child: ErrorPanel(message: _error!, onRetry: _load),
      );
    }
    final story = _story ?? {};
    final roles = ref.watch(authControllerProvider).user?['roles'];
    final canComment =
        roles is List && roles.contains('learner') ||
        roles is List && roles.contains('admin');
    final canModerate =
        roles is List && (roles.contains('editor') || roles.contains('admin'));
    return ScreenFrame(
      title: storyTitle(story),
      child: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          Text(
            story['source_text']?.toString() ?? '',
            style: const TextStyle(fontSize: 17, height: 1.6),
          ),
          const Divider(height: 28),
          Text(
            story['translated_text']?.toString() ?? '',
            style: const TextStyle(height: 1.55),
          ),
          const SizedBox(height: 18),
          const Text(
            'Yorumlar',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
          ),
          for (final comment in _comments)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const CircleAvatar(child: Icon(Icons.person_outline)),
              title: Text(comment['username']?.toString() ?? 'Öğrenci'),
              subtitle: Text(comment['body']?.toString() ?? ''),
              trailing: canModerate
                  ? IconButton(
                      tooltip: 'Yorumu gizle',
                      onPressed: () => _hideComment(comment),
                      icon: const Icon(Icons.visibility_off_outlined),
                    )
                  : null,
            ),
          if (_comments.isEmpty)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 12),
              child: Text('Henüz yorum yok.'),
            ),
          if (canComment) ...[
            TextField(
              controller: _comment,
              maxLength: 2000,
              decoration: const InputDecoration(labelText: 'Yorum yaz'),
            ),
            FilledButton(
              onPressed: _sending ? null : _send,
              child: Text(_sending ? 'Gönderiliyor…' : 'Yorum ekle'),
            ),
          ],
        ],
      ),
    );
  }
}

class LeaderboardScreen extends ConsumerStatefulWidget {
  const LeaderboardScreen({super.key});
  @override
  ConsumerState<LeaderboardScreen> createState() => _LeaderboardScreenState();
}

class _LeaderboardScreenState extends ConsumerState<LeaderboardScreen> {
  List<Map<String, dynamic>> _users = [];
  String? _error;
  bool _loading = true;
  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final response = await appDio(ref).get('leaderboard');
      if (mounted) {
        setState(() {
          _users = asMapList(response.data);
          _error = null;
          _loading = false;
        });
      }
    } catch (error) {
      if (mounted) {
        setState(() {
          _error = readableError(error);
          _loading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) => ScreenFrame(
    title: 'Lider tablosu',
    child: _loading
        ? const LoadingPanel()
        : _error != null
        ? ErrorPanel(message: _error!, onRetry: _load)
        : _users.isEmpty
        ? const EmptyPanel(
            title: 'Sıralama hazır değil',
            body: 'Henüz yeterli öğrenme verisi yok.',
          )
        : ListView.builder(
            itemCount: _users.length,
            itemBuilder: (context, index) {
              final user = _users[index];
              return ListTile(
                leading: CircleAvatar(child: Text('${index + 1}')),
                title: Text(user['username']?.toString() ?? ''),
                subtitle: Text(user['rank']?.toString() ?? ''),
                trailing: Text(
                  '${user['xp'] ?? 0} XP',
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
              );
            },
          ),
  );
}

class _StoryTile extends StatelessWidget {
  const _StoryTile({
    required this.story,
    required this.onTap,
    this.community = false,
  });
  final Map<String, dynamic> story;
  final VoidCallback onTap;
  final bool community;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.symmetric(vertical: 6),
    child: ListTile(
      title: Text(
        story['topic']?.toString() ?? 'Hikâye',
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: const TextStyle(fontWeight: FontWeight.w700),
      ),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            story['source_text']?.toString() ?? '',
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 5),
          Text(
            '${story['level'] ?? ''} · ${community ? story['username'] ?? 'Topluluk' : prettyDate(story['created_at'])}',
            style: const TextStyle(fontSize: 12),
          ),
        ],
      ),
      trailing: const Icon(Icons.chevron_right),
      onTap: onTap,
    ),
  );
}
