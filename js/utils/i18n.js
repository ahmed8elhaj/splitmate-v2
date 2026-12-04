import { preferences } from '../state/preferences.js';

const strings = {
  Dashboard: ['Tableau de bord', 'لوحة التحكم'],
  Groups: ['Groupes', 'المجموعات'],
  Expenses: ['Dépenses', 'المصاريف'],
  Balances: ['Soldes', 'الأرصدة'],
  Settings: ['Paramètres', 'الإعدادات'],
  'New group': ['Nouveau groupe', 'مجموعة جديدة'],
  '＋ New group': ['＋ Nouveau groupe', '＋ مجموعة جديدة'],
  'My groups': ['Mes groupes', 'مجموعاتي'],
  'Your shared expenses': ['Vos dépenses partagées', 'مصاريفك المشتركة'],
  'Keep every group, payment and balance organized.': [
    'Organisez vos groupes, paiements et soldes.',
    'نظّم مجموعاتك ومدفوعاتك وأرصدتك.',
  ],
  'Manage trips, households and shared projects.': [
    'Gérez vos voyages, foyers et projets partagés.',
    'أدر رحلاتك ومصاريفك ومشاريعك المشتركة.',
  ],
  'Search and review every shared purchase.': [
    'Recherchez et consultez vos achats partagés.',
    'ابحث في مشترياتك المشتركة.',
  ],
  'Review debts independently for each currency and group.': [
    'Consultez les dettes par devise et groupe.',
    'راجع الديون لكل عملة ومجموعة.',
  ],
  'Open group': ['Ouvrir le groupe', 'فتح المجموعة'],
  'Edit group': ['Modifier le groupe', 'تعديل المجموعة'],
  'Delete group': ['Supprimer le groupe', 'حذف المجموعة'],
  'Create group': ['Créer un groupe', 'إنشاء مجموعة'],
  'Close group': ['Clôturer le groupe', 'إغلاق المجموعة'],
  Reopen: ['Rouvrir', 'إعادة فتح'],
  'Group name': ['Nom du groupe', 'اسم المجموعة'],
  Description: ['Description', 'الوصف'],
  Currency: ['Devise', 'العملة'],
  Date: ['Date', 'التاريخ'],
  '＋ Add member': ['＋ Ajouter un membre', '＋ إضافة عضو'],
  'Add member': ['Ajouter un membre', 'إضافة عضو'],
  'Edit member': ['Modifier le membre', 'تعديل العضو'],
  Members: ['Membres', 'الأعضاء'],
  Name: ['Nom', 'الاسم'],
  '＋ Add expense': ['＋ Ajouter une dépense', '＋ إضافة مصروف'],
  'Add expense': ['Ajouter une dépense', 'إضافة مصروف'],
  'Edit expense': ['Modifier la dépense', 'تعديل المصروف'],
  Title: ['Titre', 'العنوان'],
  Amount: ['Montant', 'المبلغ'],
  Category: ['Catégorie', 'الفئة'],
  'Paid by': ['Payé par', 'دفع بواسطة'],
  'Split method': ['Mode de partage', 'طريقة التقسيم'],
  Equal: ['Égal', 'بالتساوي'],
  Percentage: ['Pourcentage', 'بالنسبة المئوية'],
  'Custom amount': ['Montant personnalisé', 'مبلغ مخصص'],
  Save: ['Enregistrer', 'حفظ'],
  Cancel: ['Annuler', 'إلغاء'],
  Edit: ['Modifier', 'تعديل'],
  Delete: ['Supprimer', 'حذف'],
  Settle: ['Rembourser', 'تسديد'],
  Undo: ['Annuler l’action', 'تراجع'],
  Redo: ['Rétablir', 'إعادة'],
  'Record settlement': ['Enregistrer un remboursement', 'تسجيل تسديد'],
  'Export PDF': ['Exporter PDF', 'تصدير PDF'],
  'Export CSV': ['Exporter CSV', 'تصدير CSV'],
  'Export JSON': ['Exporter JSON', 'تصدير JSON'],
  'Set budget': ['Définir le budget', 'تحديد الميزانية'],
  'Schedule expense': ['Planifier la dépense', 'جدولة المصروف'],
  Receipt: ['Justificatif', 'فاتورة'],
  'Member report': ['Rapport individuel', 'تقرير العضو'],
  Language: ['Langue', 'اللغة'],
  'Default currency': ['Devise par défaut', 'العملة الافتراضية'],
  'Show analytics': ['Afficher les statistiques', 'عرض الإحصائيات'],
  'Import JSON': ['Importer JSON', 'استيراد JSON'],
  'Load demo': ['Charger la démo', 'تحميل بيانات تجريبية'],
  'Activity log': ['Journal des activités', 'سجل العمليات'],
  Help: ['Aide', 'مساعدة'],
  'Save preferences': ['Enregistrer les préférences', 'حفظ الإعدادات'],
  Preferences: ['Préférences', 'التفضيلات'],
  'Data and backup': ['Données et sauvegarde', 'البيانات والنسخ الاحتياطي'],
  Budget: ['Budget', 'الميزانية'],
  'Recurring expenses': ['Dépenses récurrentes', 'المصاريف المتكررة'],
  'Generate due expenses': ['Générer les dépenses dues', 'إنشاء المصاريف المستحقة'],
  'Remove schedule': ['Supprimer la récurrence', 'إزالة الجدولة'],
  'Attach receipt': ['Joindre un justificatif', 'إرفاق فاتورة'],
  'Download receipt': ['Télécharger le justificatif', 'تحميل الفاتورة'],
  'Remove receipt': ['Supprimer le justificatif', 'حذف الفاتورة'],
  Continue: ['Continuer', 'متابعة'],
  Confirm: ['Confirmer', 'تأكيد'],
  'Dark mode': ['Mode sombre', 'الوضع الداكن'],
  'Light mode': ['Mode clair', 'الوضع الفاتح'],
};

export function t(text) {
  const index = preferences.language === 'fr' ? 0 : preferences.language === 'ar' ? 1 : -1;
  return index < 0 ? text : strings[text]?.[index] || text;
}

export function applyLocale() {
  if (!document.documentElement) return;
  document.documentElement.lang = preferences.language;
  document.documentElement.dir = preferences.language === 'ar' ? 'rtl' : 'ltr';
  for (const node of document.querySelectorAll('[data-i18n]'))
    node.textContent = t(node.dataset.i18n);
}
